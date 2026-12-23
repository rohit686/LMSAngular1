import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { forkJoin, switchMap, throwError } from 'rxjs';
import { ApiService } from '../api.service';
import type {
  AmcBillingDetails,
  CompleteElevatorInstallationRequest,
  Elevator as ApiElevator,
  Project,
  UpdateAmcBillingRequest,
} from '../api.models';
import { AuthService } from '../auth.service';

interface ElevatorView extends ApiElevator {
  projectName: string;
  projectSite: string;
  customerName?: string;
}

@Component({
  selector: 'app-elevators',
  templateUrl: './elevators.html',
  styleUrl: './elevators.css',
})
export class Elevators implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  readonly amcOnly = input(false);
  protected readonly dashboard = output<void>();
  protected readonly addFormOpen = signal(false);
  protected readonly selectedElevator = signal<ElevatorView | null>(null);
  protected readonly installationSaving = signal(false);
  protected readonly installationError = signal('');
  protected readonly amcLoading = signal(false);
  protected readonly amcSaving = signal(false);
  protected readonly amcError = signal('');
  protected readonly amcDetails = signal<AmcBillingDetails | null>(null);
  protected readonly toast = signal('');
  protected readonly error = signal('');
  protected readonly projects = signal<Project[]>([]);
  protected readonly elevators = signal<ElevatorView[]>([]);
  protected readonly visibleElevators = computed(() => this.elevators());
  protected readonly amcInvoiceAmount = computed(
    () => this.amcDetails()?.invoice?.amount ?? this.amcDetails()?.contract.amount ?? 0,
  );
  protected readonly amcPaidAmount = computed(() => this.amcDetails()?.invoice?.paidAmount ?? 0);
  protected readonly amcRemainingAmount = computed(() =>
    Math.max(this.amcInvoiceAmount() - this.amcPaidAmount(), 0),
  );
  protected readonly canManageElevators = computed(
    () => (this.auth.user()?.role ?? '').toUpperCase() === 'ADMIN',
  );

  ngOnInit(): void {
    this.loadElevators();
  }

  private loadElevators(): void {
    forkJoin({
      elevators: this.amcOnly() ? this.api.getActiveAmcElevators() : this.api.getElevators(),
      projects: this.api.getProjects(),
    }).subscribe({
      next: ({ elevators, projects }) => {
        this.projects.set(projects);
        this.elevators.set(
          elevators.map((elevator) => {
            const project = projects.find((item) => item.id === elevator.projectId);
            return {
              ...elevator,
              projectName: project?.name ?? '',
              projectSite: project?.site ?? '',
              customerName: project?.customerName,
            };
          }),
        );
        this.error.set('');
      },
      error: (error: unknown) => this.error.set(this.errorMessage(error)),
    });
  }

  protected addElevator(
    event: Event,
    name: string,
    type: string,
    capacity: string,
    installationDate: string,
    projectId: string,
  ): void {
    event.preventDefault();
    const selectedProject = this.projects().find((project) => project.id === Number(projectId));
    const persons = Number(capacity);
    if (
      !name.trim() ||
      !type.trim() ||
      !selectedProject ||
      !Number.isInteger(persons) ||
      persons < 1
    ) {
      this.error.set('Enter elevator details and select a project.');
      return;
    }

    this.api
      .createElevator({
        name: name.trim(),
        type: type.trim(),
        capacity: persons,
        installationDate: installationDate || undefined,
        projectId: selectedProject.id,
        status: 'IN_PROGRESS',
      })
      .subscribe({
        next: (elevator) => {
          this.elevators.update((items) => [
            {
              ...elevator,
              projectName: selectedProject.name,
              projectSite: selectedProject.site,
              customerName: selectedProject.customerName,
            },
            ...items,
          ]);
          this.addFormOpen.set(false);
          this.error.set('');
          this.showToast('Elevator added');
        },
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
  }

  protected displayStatus(status: ApiElevator['status']): string {
    switch (status) {
      case 'ACTIVE':
        return 'Operational';
      case 'MAINTENANCE':
        return 'Under Maintenance';
      case 'OUT_OF_SERVICE':
        return 'Out of Service';
      default:
        return 'In Progress';
    }
  }

  protected displayInstallationStatus(status: ApiElevator['installationStatus']): string {
    return status === 'COMPLETED' ? 'Completed' : 'In Progress';
  }

  protected displayInvoiceStatus(status?: string | null): string {
    switch (status?.toUpperCase()) {
      case 'PAID':
        return 'Paid';
      case 'PARTIAL':
        return 'Partially paid';
      case 'DUE':
        return 'Due';
      default:
        return 'Not generated';
    }
  }

  protected isInstallationComplete(elevator: ElevatorView): boolean {
    return elevator.installationStatus === 'COMPLETED';
  }

  protected openInstallationForm(elevator: ElevatorView): void {
    if (this.isInstallationComplete(elevator)) {
      this.openAmcDetails(elevator);
      return;
    }
    this.selectedElevator.set(elevator);
    this.installationError.set('');
  }

  protected closeInstallationForm(): void {
    if (!this.installationSaving() && !this.amcSaving() && !this.amcLoading()) {
      this.selectedElevator.set(null);
      this.amcDetails.set(null);
      this.amcError.set('');
    }
  }

  protected openAmcDetails(elevator: ElevatorView): void {
    if (!this.canManageElevators()) {
      this.amcError.set('Only admins can view or update AMC billing details.');
      return;
    }
    this.selectedElevator.set(elevator);
    this.amcDetails.set(null);
    this.amcError.set('');
    this.amcLoading.set(true);
    this.api
      .getAmcContracts()
      .pipe(
        switchMap((contracts) => {
          const contract = contracts.find(
            (item) => item.elevatorId === elevator.id && item.status.toUpperCase() === 'ACTIVE',
          );
          return contract
            ? this.api.getAmcBilling(contract.id)
            : throwError(() => new Error('No AMC contract is linked to this elevator.'));
        }),
      )
      .subscribe({
        next: (details) => {
          this.amcDetails.set(details);
          this.amcLoading.set(false);
        },
        error: (error: unknown) => {
          this.amcLoading.set(false);
          this.amcError.set(this.errorMessage(error, 'AMC billing'));
        },
      });
  }

  protected updateAmcBilling(event: Event, form: HTMLFormElement): void {
    event.preventDefault();
    const details = this.amcDetails();
    if (!details || !this.canManageElevators()) {
      this.amcError.set('AMC billing details are unavailable. Reload and try again.');
      return;
    }

    const formData = new FormData(form);
    const value = (key: string): string => {
      const field = formData.get(key);
      return typeof field === 'string' ? field : '';
    };
    const amount = Number(value('amount'));
    const request: UpdateAmcBillingRequest = {
      startDate: value('startDate'),
      endDate: value('endDate'),
      amount,
    };
    if (
      !request.startDate ||
      !request.endDate ||
      request.endDate < request.startDate ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      this.amcError.set('Enter valid AMC dates and a billing amount greater than zero.');
      return;
    }

    this.amcSaving.set(true);
    this.amcError.set('');
    this.api.updateAmcBilling(details.contract.id, request).subscribe({
      next: (updatedDetails) => {
        this.amcDetails.set(updatedDetails);
        this.amcSaving.set(false);
        this.showToast('AMC billing and invoice updated');
      },
      error: (error: unknown) => {
        this.amcSaving.set(false);
        this.amcError.set(this.errorMessage(error, 'AMC billing'));
      },
    });
  }

  protected completeInstallation(event: Event, form: HTMLFormElement): void {
    event.preventDefault();
    const elevator = this.selectedElevator();
    if (!elevator || !this.canManageElevators()) {
      this.installationError.set('Only admins can complete elevator installations.');
      return;
    }

    const formData = new FormData(form);
    const dateValue = (key: string): string => {
      const field = formData.get(key);
      return typeof field === 'string' ? field : '';
    };
    const amcDates: CompleteElevatorInstallationRequest = {
      amcStartDate: dateValue('amcStartDate'),
      amcEndDate: dateValue('amcEndDate'),
    };
    if (
      !amcDates.amcStartDate ||
      !amcDates.amcEndDate ||
      amcDates.amcEndDate < amcDates.amcStartDate
    ) {
      this.installationError.set(
        'Enter valid AMC dates; the end date cannot be before the start date.',
      );
      return;
    }

    const updatingAmc = this.isInstallationComplete(elevator);
    this.installationSaving.set(true);
    this.installationError.set('');
    this.api.completeElevatorInstallation(elevator.id, amcDates).subscribe({
      next: (updatedElevator) => {
        this.elevators.update((items) =>
          items.map((item) =>
            item.id === elevator.id
              ? {
                  ...updatedElevator,
                  projectName: elevator.projectName,
                  projectSite: elevator.projectSite,
                  customerName: elevator.customerName,
                }
              : item,
          ),
        );
        this.selectedElevator.set(null);
        this.installationSaving.set(false);
        this.showToast(
          updatingAmc
            ? 'AMC dates updated for elevator'
            : 'Installation completed; elevator added to AMC',
        );
      },
      error: (error: unknown) => {
        this.installationSaving.set(false);
        this.installationError.set(this.errorMessage(error));
      },
    });
  }

  protected showToast(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2600);
  }

  protected formatAmount(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount);
  }

  private errorMessage(error: unknown, subject = 'elevators'): string {
    if (!(error instanceof HttpErrorResponse)) {
      return error instanceof Error && error.message
        ? error.message
        : `Could not load or save ${subject}. Please try again.`;
    }
    if (error.status === 0) {
      return 'Unable to reach the API. Check that the backend is running.';
    }
    if (error.status === 401 || error.status === 403) {
      return `Your session may have expired or may not have permission to manage ${subject}. Sign in again or contact your administrator.`;
    }

    const detail =
      typeof error.error === 'string'
        ? error.error
        : typeof error.error?.message === 'string'
          ? error.error.message
          : '';
    return detail
      ? `Could not save ${subject}: ${detail}`
      : `Could not save ${subject} (HTTP ${error.status}). Check the details and try again.`;
  }
}

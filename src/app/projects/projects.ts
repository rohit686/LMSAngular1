import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, output, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from '../api.service';
import type {
  Customer,
  Elevator,
  Project as ApiProject,
  UpdateProjectStatusRequest,
} from '../api.models';
import { AuthService } from '../auth.service';

type ProjectStatus = 'In Progress' | 'Completed' | 'On Hold';
type Project = Omit<ApiProject, 'status'> & { elevators: number; status: ProjectStatus };

@Component({
  selector: 'app-projects',
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  protected readonly dashboard = output<void>();
  protected readonly addCustomerRequested = output<void>();
  protected readonly searchTerm = signal('');
  protected readonly selectedStatus = signal<'All' | ProjectStatus>('All');
  protected readonly addFormOpen = signal(false);
  protected readonly customerMode = signal<'existing' | 'new'>('existing');
  protected readonly selectedCustomerId = signal('');
  protected readonly includeElevator = signal(false);
  protected readonly saving = signal(false);
  protected readonly selectedProject = signal<Project | null>(null);
  protected readonly projectStatus = signal<UpdateProjectStatusRequest['status']>('IN_PROGRESS');
  protected readonly statusSaving = signal(false);
  protected readonly statusError = signal('');
  protected readonly toast = signal('');
  protected readonly error = signal('');
  protected readonly customers = signal<Customer[]>([]);
  protected readonly projects = signal<Project[]>([]);
  protected readonly statuses = ['All', 'In Progress', 'Completed', 'On Hold'] as const;
  protected readonly canManageProjects = computed(
    () => (this.auth.user()?.role ?? '').toUpperCase() === 'ADMIN',
  );

  protected readonly filteredProjects = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const status = this.selectedStatus();
    return this.projects().filter((project) => {
      const matchesStatus = status === 'All' || project.status === status;
      const matchesSearch = `${project.name} ${project.site} ${project.status}`
        .toLowerCase()
        .includes(query);
      return matchesStatus && matchesSearch;
    });
  });

  ngOnInit(): void {
    this.loadProjects();
  }

  private loadProjects(): void {
    forkJoin({
      projects: this.api.getProjects(),
      elevators: this.api.getElevators(),
      customers: this.api.getCustomers(),
    }).subscribe({
      next: ({ projects, elevators, customers }) => {
        this.projects.set(projects.map((project) => this.withElevatorCount(project, elevators)));
        this.customers.set(customers);
        this.error.set('');
      },
      error: (error: unknown) => this.error.set(this.errorMessage(error)),
    });
  }

  private withElevatorCount(project: ApiProject, elevators: Elevator[]): Project {
    return {
      ...project,
      status: this.toDisplayStatus(project.status),
      elevators: elevators.filter((elevator) => elevator.projectId === project.id).length,
    };
  }

  private toDisplayStatus(status: ApiProject['status']): ProjectStatus {
    switch (status.toUpperCase().replaceAll(' ', '_')) {
      case 'COMPLETED':
        return 'Completed';
      case 'ON_HOLD':
        return 'On Hold';
      default:
        return 'In Progress';
    }
  }

  private toApiStatus(status: ProjectStatus): UpdateProjectStatusRequest['status'] {
    switch (status) {
      case 'Completed':
        return 'COMPLETED';
      case 'On Hold':
        return 'ON_HOLD';
      default:
        return 'IN_PROGRESS';
    }
  }

  protected onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected openProject(project: Project): void {
    this.selectedProject.set(project);
    this.projectStatus.set(this.toApiStatus(project.status));
    this.statusError.set('');
  }

  protected closeProject(): void {
    if (!this.statusSaving()) {
      this.selectedProject.set(null);
    }
  }

  protected onProjectStatusChange(event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    if (status === 'IN_PROGRESS' || status === 'ON_HOLD' || status === 'COMPLETED') {
      this.projectStatus.set(status);
      this.statusError.set('');
    } else {
      this.statusError.set('Select a valid project status.');
    }
  }

  protected updateProjectStatus(event: Event): void {
    event.preventDefault();
    const project = this.selectedProject();
    if (!project || !this.canManageProjects()) {
      this.statusError.set('Only admins can update project status.');
      return;
    }

    const status = this.projectStatus();
    this.statusSaving.set(true);
    this.statusError.set('');
    this.api.updateProjectStatus(project.id, { status }).subscribe({
      next: () => {
        const updatedProject = { ...project, status: this.toDisplayStatus(status) };
        this.projects.update((projects) =>
          projects.map((item) => (item.id === project.id ? updatedProject : item)),
        );
        this.selectedProject.set(null);
        this.statusSaving.set(false);
        this.showToast(
          status === 'COMPLETED' ? 'Project marked completed' : 'Project status updated',
        );
      },
      error: (error: unknown) => {
        this.statusSaving.set(false);
        this.statusError.set(this.errorMessage(error));
      },
    });
  }

  protected projectCustomerName(project: Project): string {
    return (
      project.customerName ??
      this.customers().find((customer) => customer.id === project.customerId)?.name ??
      'Customer not found'
    );
  }

  protected openAddForm(): void {
    this.error.set('');
    this.customerMode.set(this.customers().length ? 'existing' : 'new');
    this.selectedCustomerId.set('');
    this.includeElevator.set(false);
    this.addFormOpen.set(true);
  }

  protected closeAddForm(): void {
    if (!this.saving()) {
      this.addFormOpen.set(false);
    }
  }

  protected onElevatorToggle(event: Event): void {
    this.includeElevator.set((event.target as HTMLInputElement).checked);
  }

  protected addProject(event: Event, form: HTMLFormElement): void {
    event.preventDefault();

    const formData = new FormData(form);
    const value = (key: string): string => {
      const field = formData.get(key);
      return typeof field === 'string' ? field : '';
    };
    const name = value('name').trim();
    const location = value('location').trim();
    const customerId = Number(value('customerId'));
    const nameNew = value('newCustomerName').trim();
    const addressNew = value('newCustomerAddress').trim();
    const phoneNew = value('newCustomerPhone').trim();

    if (!name || !location) {
      this.error.set('Enter a project name and site.');
      return;
    }

    let customer: Customer | undefined;
    if (this.customerMode() === 'existing') {
      customer = this.customers().find((item) => item.id === customerId);
      if (!customer) {
        this.error.set('Select a customer.');
        return;
      }
    } else if (!nameNew || !addressNew || !phoneNew) {
      this.error.set('Enter the new customer name, location, and phone number.');
      return;
    }

    let elevator: Omit<Elevator, 'id' | 'projectId'> | undefined;
    if (this.includeElevator()) {
      const elevatorName = value('elevatorName').trim();
      const type = value('elevatorType').trim();
      const capacity = Number(value('elevatorCapacity'));
      if (!elevatorName || !type || !Number.isInteger(capacity) || capacity < 1) {
        this.error.set('Enter the elevator name, type, and a valid capacity.');
        return;
      }
      elevator = {
        name: elevatorName,
        type,
        capacity,
        installationDate: value('installationDate') || undefined,
        status: 'IN_PROGRESS',
      };
    }

    this.error.set('');
    this.saving.set(true);
    const saveProject = (selectedCustomer: Customer, customerWasCreated: boolean): void => {
      this.api
        .createProject({
          name,
          customerId: selectedCustomer.id,
          site: location,
          status: 'IN_PROGRESS',
        })
        .subscribe({
          next: (project) => {
            this.projects.update((projects) => [this.withElevatorCount(project, []), ...projects]);
            if (!elevator) {
              this.finishAddingProject('Project added');
              return;
            }

            this.api.createElevator({ ...elevator, projectId: project.id }).subscribe({
              next: (createdElevator) => {
                this.projects.update((projects) =>
                  projects.map((item) =>
                    item.id === project.id
                      ? this.withElevatorCount(project, [createdElevator])
                      : item,
                  ),
                );
                this.finishAddingProject('Project and elevator added');
              },
              error: (error: unknown) => {
                this.addFormOpen.set(false);
                this.saving.set(false);
                this.error.set(
                  `Project created, but the elevator could not be saved. ${this.requestError(error, 'elevator')} You can add it later from Elevators.`,
                );
              },
            });
          },
          error: (error: unknown) => {
            this.saving.set(false);
            this.error.set(
              customerWasCreated
                ? `Customer created, but the project could not be saved. ${this.requestError(error, 'project')}`
                : this.requestError(error, 'project'),
            );
          },
        });
    };

    if (this.customerMode() === 'new') {
      this.api
        .createCustomer({
          name: nameNew,
          company: value('newCustomerCompany').trim() || undefined,
          email: value('newCustomerEmail').trim() || undefined,
          address: addressNew,
          phone: phoneNew,
        })
        .subscribe({
          next: (createdCustomer) => {
            this.customers.update((customers) => [createdCustomer, ...customers]);
            this.customerMode.set('existing');
            this.selectedCustomerId.set(String(createdCustomer.id));
            saveProject(createdCustomer, true);
          },
          error: (error: unknown) => {
            this.saving.set(false);
            this.error.set(this.requestError(error, 'customer'));
          },
        });
    } else if (customer) {
      saveProject(customer, false);
    }
  }

  private finishAddingProject(message: string): void {
    this.selectedStatus.set('All');
    this.searchTerm.set('');
    this.addFormOpen.set(false);
    this.saving.set(false);
    this.showToast(message);
  }

  private requestError(error: unknown, resource: 'customer' | 'project' | 'elevator'): string {
    if (!(error instanceof HttpErrorResponse)) {
      return `Could not save the ${resource}. Please try again.`;
    }
    if (error.status === 0) {
      return 'Unable to reach the API. Check that the backend is running.';
    }
    if (error.status === 401 || error.status === 403) {
      return `Your session may have expired or may not have permission to manage ${resource}s. Sign in again or contact your administrator.`;
    }

    const detail =
      typeof error.error === 'string'
        ? error.error
        : typeof error.error?.message === 'string'
          ? error.error.message
          : '';
    return detail
      ? `Could not save the ${resource}: ${detail}`
      : `Could not save the ${resource} (HTTP ${error.status}). Check the details and try again.`;
  }

  protected onCustomerChange(event: Event): void {
    this.selectedCustomerId.set((event.target as HTMLSelectElement).value);
  }

  protected showToast(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2600);
  }

  private errorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) {
      return 'Could not load or save projects. Please try again.';
    }
    if (error.status === 0) {
      return 'Unable to reach the API. Check that the backend is running.';
    }
    if (error.status === 401 || error.status === 403) {
      return 'Your session may have expired or may not have permission to manage projects. Sign in again or contact your administrator.';
    }

    const detail =
      typeof error.error === 'string'
        ? error.error
        : typeof error.error?.message === 'string'
          ? error.error.message
          : '';
    return detail
      ? `Could not save the project: ${detail}`
      : `Could not save the project (HTTP ${error.status}). Check the project details and try again.`;
  }
}

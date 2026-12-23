import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, output, signal, ViewChild } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { ActivityLog } from '../activity-log/activity-log';
import { MediaAttachmentPicker } from '../media-attachment-picker/media-attachment-picker';
import type { MediaAttachments } from '../media-attachment-picker/media-attachment-picker';
import type {
  AmcContract,
  Customer,
  CustomerBalance,
  CustomerPortalComplaint,
  Elevator,
  Project,
  ServiceCall,
} from '../api.models';

type CustomerSection = 'home' | 'raise' | 'issues' | 'amc' | 'profile' | 'activity';

@Component({
  imports: [ActivityLog, MediaAttachmentPicker],
  selector: 'app-customer-portal',
  templateUrl: './customer-portal.html',
  styleUrl: './customer-portal.css',
})
export class CustomerPortal implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  @ViewChild(MediaAttachmentPicker) private mediaPicker?: MediaAttachmentPicker;
  readonly signOutRequested = output<void>();
  readonly dashboard = output<void>();

  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly section = signal<CustomerSection>('home');
  protected readonly customer = signal<Customer | null>(null);
  protected readonly projects = signal<Project[]>([]);
  protected readonly elevators = signal<Elevator[]>([]);
  protected readonly amcContracts = signal<AmcContract[]>([]);
  protected readonly balance = signal<CustomerBalance | null>(null);
  protected readonly complaints = signal<CustomerPortalComplaint[]>([]);
  protected readonly showComplaintForm = signal(false);
  protected readonly saving = signal(false);
  protected readonly selectedProjectId = signal('');
  protected readonly selectedElevatorId = signal('');
  protected readonly priority = signal<ServiceCall['priority']>('Medium');
  protected readonly media = signal<MediaAttachments>({ photos: [], voiceNotes: [] });

  protected readonly remainingBalance = computed(() => this.balance()?.remainingBalance ?? 0);
  protected readonly activeAmcCount = computed(
    () => this.amcContracts().filter((contract) => contract.status === 'ACTIVE').length,
  );
  protected readonly recentComplaints = computed(() => this.complaints().slice(0, 3));
  protected readonly visibleElevators = computed(() =>
    this.elevators().filter(
      (elevator) => elevator.projectId === Number(this.selectedProjectId()),
    ),
  );

  ngOnInit(): void {
    forkJoin({
      customer: this.api.getCustomerPortalProfile(),
      projects: this.api.getCustomerPortalProjects(),
      elevators: this.api.getCustomerPortalElevators(),
      amcContracts: this.api.getCustomerPortalAmcContracts(),
      balance: this.api.getCustomerPortalBalance(),
      complaints: this.api.getCustomerPortalComplaints(),
    }).subscribe({
      next: ({ customer, projects, elevators, amcContracts, balance, complaints }) => {
        this.customer.set(customer);
        this.projects.set(projects);
        this.elevators.set(elevators);
        this.amcContracts.set(amcContracts);
        this.balance.set(balance);
        this.complaints.set(complaints);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(this.errorMessage(error));
      },
    });
  }

  protected selectProject(event: Event): void {
    this.selectedProjectId.set((event.target as HTMLSelectElement).value);
    this.selectedElevatorId.set('');
  }

  protected navigate(section: CustomerSection): void {
    this.error.set('');
    this.section.set(section);
  }

  protected raiseComplaintFromHome(): void {
    this.selectedProjectId.set(this.projects()[0] ? String(this.projects()[0].id) : '');
    this.navigate('raise');
  }

  protected goBackHome(): void {
    this.navigate('home');
  }

  protected selectElevator(event: Event): void {
    this.selectedElevatorId.set((event.target as HTMLSelectElement).value);
  }

  protected selectPriority(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'High' || value === 'Medium' || value === 'Low') {
      this.priority.set(value);
    }
  }

  protected raiseComplaint(
    event: SubmitEvent,
    titleInput: HTMLInputElement,
    issueInput: HTMLTextAreaElement,
  ): void {
    event.preventDefault();
    if (this.saving()) return;
    const projectId = Number(this.selectedProjectId());
    const elevatorId = Number(this.selectedElevatorId());
    const title = titleInput.value.trim();
    const issue = issueInput.value.trim();
    if (!projectId || !elevatorId || !title || !issue) {
      this.error.set('Select a project and elevator, then enter the complaint details.');
      return;
    }

    this.error.set('');
    this.saving.set(true);
    this.api.createCustomerPortalComplaint({
      projectId,
      elevatorId,
      issueType: title,
      title,
      description: issue,
      priority: this.portalPriority(this.priority()),
    }, this.media()).subscribe({
      next: (complaint) => {
        this.complaints.update((complaints) => [complaint, ...complaints]);
        this.saving.set(false);
        this.showComplaintForm.set(false);
        this.media.set({ photos: [], voiceNotes: [] });
        this.mediaPicker?.clear();
        titleInput.value = '';
        issueInput.value = '';
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.error.set(this.errorMessage(error));
      },
    });
  }

  protected statusLabel(complaint: CustomerPortalComplaint): string {
    switch (complaint.status) {
      case 'OPEN':
        return 'Open';
      case 'IN_PROGRESS':
        return 'In Progress';
      case 'RESOLVED':
        return 'Resolved';
    }
  }

  protected statusClass(complaint: CustomerPortalComplaint): string {
    return this.statusLabel(complaint).toLowerCase().replaceAll(' ', '-');
  }

  protected dateLabel(complaint: CustomerPortalComplaint): string {
    const value = complaint.createdAt;
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
  }

  protected projectName(projectId: number): string {
    return this.projects().find((project) => project.id === projectId)?.name ?? 'AMC Project';
  }

  protected projectSite(projectId: number): string {
    return this.projects().find((project) => project.id === projectId)?.site ?? '';
  }

  protected elevatorName(elevatorId?: number): string {
    if (elevatorId === undefined) return 'All elevators';
    return this.elevators().find((elevator) => elevator.id === elevatorId)?.name ?? `Lift ${elevatorId}`;
  }

  protected formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  }

  protected authNameFallback(): string {
    return this.auth.user()?.fullName ?? 'Customer';
  }

  private errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'Unable to reach the API. Check that the backend is running.';
      if (error.status === 401 || error.status === 403) {
        return 'Your session may have expired. Sign in again.';
      }
    }
    return 'Could not load your account details. Please try again.';
  }

  private portalPriority(priority: ServiceCall['priority']): CustomerPortalComplaint['priority'] {
    switch (priority) {
      case 'High':
        return 'HIGH';
      case 'Medium':
        return 'MEDIUM';
      case 'Low':
        return 'LOW';
    }
  }

}

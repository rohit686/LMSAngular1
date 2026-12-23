import { HttpErrorResponse } from '@angular/common/http';
import { UpperCasePipe } from '@angular/common';
import { Component, computed, inject, OnInit, output, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { getTechnicianId, isAssignedToTechnician } from '../technician-access';
import type {
  Customer,
  CustomerComplaint as ApiCustomerComplaint,
  Elevator,
  Project,
  ServiceCall,
  Technician,
} from '../api.models';

type ComplaintStatus = 'Open' | 'In Progress' | 'Resolved';
type ComplaintFilter = 'All' | ComplaintStatus;

interface Complaint {
  id: string;
  call?: ServiceCall;
  customerComplaint?: ApiCustomerComplaint;
  number: string;
  customer: string;
  building: string;
  elevator: string;
  issueType: string;
  description: string;
  priority: ServiceCall['priority'];
  status: ComplaintStatus;
  date: string;
  assignedTo: string;
  phone: string;
}

@Component({
  selector: 'app-customer-complaints',
  imports: [UpperCasePipe],
  templateUrl: './customer-complaints.html',
  styleUrl: './customer-complaints.css',
})
export class CustomerComplaints implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  protected readonly dashboard = output<void>();
  protected readonly createRequested = output<void>();
  protected readonly reassignRequested = output<ServiceCall>();
  protected readonly complaints = signal<Complaint[]>([]);
  protected readonly selectedComplaint = signal<Complaint | null>(null);
  protected readonly selectedFilter = signal<ComplaintFilter>('All');
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly techniciansList = signal<Technician[]>([]);
  protected readonly assignmentTechnicianId = signal('');
  protected readonly assignmentSaving = signal(false);
  protected readonly assignmentError = signal('');
  protected readonly isTechnician = computed(
    () => (this.auth.user()?.role ?? '').toUpperCase() === 'TECHNICIAN',
  );
  protected readonly filters: ComplaintFilter[] = ['All', 'Open', 'In Progress', 'Resolved'];
  protected readonly visibleComplaints = computed(() => {
    const filter = this.selectedFilter();
    return this.complaints().filter((complaint) => filter === 'All' || complaint.status === filter);
  });

  ngOnInit(): void {
    forkJoin({
      portalComplaints: this.api.getCustomerComplaints(),
      projects: this.api.getProjects(),
      elevators: this.api.getElevators(),
      technicians: this.api.getTechnicians(),
      customers: this.api.getCustomers(),
    }).subscribe({
      next: ({ portalComplaints, projects, elevators, technicians, customers }) => {
        this.techniciansList.set(technicians);
        const technicianId = this.isTechnician()
          ? getTechnicianId(this.auth.user(), technicians)
          : null;
        if (this.isTechnician() && technicianId === null) {
          this.loading.set(false);
          this.error.set('No technician profile matches your account. Contact your administrator.');
          return;
        }

        const customerComplaints = portalComplaints
          .filter(
            (complaint) => !this.isTechnician() || complaint.assignedTechnicianId === technicianId,
          )
          .map((complaint) => this.toPortalComplaint(complaint));
        if (!projects.length) {
          this.complaints.set(customerComplaints);
          this.loading.set(false);
          return;
        }

        forkJoin(projects.map((project) => this.api.getProjectServiceCalls(project.id))).subscribe({
          next: (callsByProject) => {
            const serviceCallComplaints = callsByProject.flatMap((calls, index) =>
              calls
                .filter(
                  (call) => !this.isTechnician() || isAssignedToTechnician(call, technicianId),
                )
                .map((call) =>
                  this.toComplaint(call, projects[index], elevators, technicians, customers),
                ),
            );
            this.complaints.set(
              [...customerComplaints, ...serviceCallComplaints].sort(
                (left, right) => Date.parse(right.date) - Date.parse(left.date),
              ),
            );
            this.loading.set(false);
          },
          error: (error: unknown) => {
            this.loading.set(false);
            this.error.set(this.errorMessage(error));
          },
        });
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(this.errorMessage(error));
      },
    });
  }

  protected openComplaint(complaint: Complaint): void {
    this.assignmentError.set('');
    this.assignmentTechnicianId.set(
      complaint.customerComplaint?.assignedTechnicianId?.toString() ??
        this.techniciansList()
          .find((technician) => technician.name === complaint.assignedTo)
          ?.id.toString() ??
        '',
    );
    this.selectedComplaint.set(complaint);
  }

  protected reassign(complaint: Complaint): void {
    if (complaint.call) {
      this.reassignRequested.emit(complaint.call);
    }
  }

  protected selectTechnician(event: Event): void {
    this.assignmentTechnicianId.set((event.target as HTMLSelectElement).value);
  }

  protected assignTechnician(complaint: Complaint): void {
    const customerComplaint = complaint.customerComplaint;
    const technicianId = Number(this.assignmentTechnicianId());
    if (
      !customerComplaint ||
      !Number.isInteger(technicianId) ||
      technicianId <= 0 ||
      this.assignmentSaving()
    ) {
      return;
    }

    this.assignmentSaving.set(true);
    this.assignmentError.set('');
    this.api.assignCustomerComplaintTechnician(customerComplaint.id, technicianId).subscribe({
      next: () => {
        const technician = this.techniciansList().find((item) => item.id === technicianId);
        if (!technician) {
          this.assignmentSaving.set(false);
          this.assignmentError.set(
            'The selected technician is no longer available. Reload and try again.',
          );
          return;
        }

        const updatedComplaint = {
          ...complaint,
          assignedTo: technician.name,
          customerComplaint: {
            ...customerComplaint,
            assignedTechnicianId: technicianId,
            assignedTo: technician.name,
          },
        };
        this.complaints.update((complaints) =>
          complaints.map((item) => (item.id === complaint.id ? updatedComplaint : item)),
        );
        this.selectedComplaint.set(updatedComplaint);
        this.assignmentSaving.set(false);
      },
      error: (error: unknown) => {
        this.assignmentSaving.set(false);
        this.assignmentError.set(this.assignmentErrorMessage(error));
      },
    });
  }

  protected backToList(): void {
    this.selectedComplaint.set(null);
  }

  protected filterBy(event: Event): void {
    const filter = (event.target as HTMLButtonElement).value;
    if (this.filters.includes(filter as ComplaintFilter)) {
      this.selectedFilter.set(filter as ComplaintFilter);
    }
  }

  protected priorityClass(priority: ServiceCall['priority']): string {
    return priority.toLowerCase();
  }

  protected statusClass(status: ComplaintStatus): string {
    return status.toLowerCase().replaceAll(' ', '-');
  }

  protected dateLabel(date?: string): string {
    if (!date) return '—';
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return date;
    const datePart = [
      parsedDate.getFullYear(),
      String(parsedDate.getMonth() + 1).padStart(2, '0'),
      String(parsedDate.getDate()).padStart(2, '0'),
    ].join('-');
    const timePart = parsedDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${datePart} · ${timePart}`;
  }

  private toComplaint(
    call: ServiceCall,
    project: Project,
    elevators: Elevator[],
    technicians: Technician[],
    customers: Customer[],
  ): Complaint {
    const customer = customers.find((item) => item.id === project.customerId);
    const elevator = elevators.find((item) => item.id === call.elevatorId);
    const technician = technicians.find((item) => item.id === call.assignedTechnicianId);
    return {
      call,
      id: `service-${call.id}`,
      number: call.callNumber,
      customer: customer?.name ?? project.customerName ?? 'Customer',
      building: project.site || project.name,
      elevator: elevator?.name ?? `Elevator ${call.elevatorId}`,
      issueType: call.title || call.issue || 'Elevator issue',
      description: call.issue || call.title || 'No description provided.',
      priority: call.priority,
      status: call.status === 'Completed' ? 'Resolved' : call.status,
      date: call.createdAt || call.scheduledAt || '',
      assignedTo: technician?.name ?? 'Unassigned',
      phone: customer?.phone || project.contactPhone || '',
    };
  }

  private toPortalComplaint(complaint: ApiCustomerComplaint): Complaint {
    return {
      customerComplaint: complaint,
      id: `portal-${complaint.id}`,
      number: complaint.complaintNumber ?? complaint.id,
      customer: complaint.customer,
      building: complaint.building,
      elevator: complaint.elevator,
      issueType: complaint.issueType,
      description: complaint.description,
      priority: this.toServiceCallPriority(complaint.priority),
      status: complaint.status,
      date: complaint.dateTime,
      assignedTo: complaint.assignedTo,
      phone: complaint.phone ?? '',
    };
  }

  private toServiceCallPriority(
    priority: ApiCustomerComplaint['priority'],
  ): ServiceCall['priority'] {
    switch (priority) {
      case 'HIGH':
        return 'High';
      case 'LOW':
        return 'Low';
      default:
        return 'Medium';
    }
  }

  private errorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) {
      return 'Could not load customer complaints. Please try again.';
    }
    if (error.status === 0) {
      return 'Unable to reach the API. Check that the backend is running.';
    }
    if (error.status === 401 || error.status === 403) {
      return 'Your session may have expired or may not have permission to view complaints. Sign in again or contact your administrator.';
    }
    return `Could not load customer complaints (HTTP ${error.status}). Please try again.`;
  }

  private assignmentErrorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) {
      return 'Could not assign the technician. Please try again.';
    }
    if (error.status === 0) {
      return 'Unable to reach the API. Check that the backend is running.';
    }
    if (error.status === 401) {
      return 'The API rejected this assignment (HTTP 401). Check your session or ask your administrator to verify assignment access.';
    }
    if (error.status === 403) {
      return 'You do not have permission to assign this complaint. Sign in again or contact your administrator.';
    }
    return `Could not assign the technician (HTTP ${error.status}). Please try again.`;
  }
}

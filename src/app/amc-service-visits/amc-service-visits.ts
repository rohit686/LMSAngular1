import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, Input, OnInit, output, signal } from '@angular/core';
import { ApiService } from '../api.service';
import type { AmcServiceVisit, Elevator, Technician } from '../api.models';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-amc-service-visits',
  templateUrl: './amc-service-visits.html',
  styleUrl: './amc-service-visits.css',
})
export class AmcServiceVisits implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  protected readonly dashboard = output<void>();
  protected readonly visits = signal<AmcServiceVisit[]>([]);
  protected readonly elevators = signal<Elevator[]>([]);
  protected readonly technicians = signal<Technician[]>([]);
  protected readonly error = signal('');
  protected readonly onlyUpcoming = signal(false);
  protected readonly scheduling = signal(false);
  protected readonly isTechnician = (this.auth.user()?.role ?? '').toUpperCase() === 'TECHNICIAN';
  protected readonly visibleVisits = computed(() => {
    const visits = this.visits();
    if (!this.onlyUpcoming()) return visits;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(today);
    end.setDate(end.getDate() + 10);
    const dateKey = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return visits.filter(
      (visit) => visit.serviceDate >= dateKey(today) && visit.serviceDate <= dateKey(end),
    );
  });

  @Input()
  set upcomingOnly(value: boolean) {
    this.onlyUpcoming.set(value);
  }

  ngOnInit(): void {
    this.loadVisits();
    if (!this.isTechnician) {
      this.api.getElevators().subscribe({
        next: (elevators) => this.elevators.set(elevators),
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
      this.api.getTechnicians().subscribe({
        next: (technicians) => this.technicians.set(technicians),
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
    }
  }

  protected scheduleVisit(
    event: Event,
    elevatorId: string,
    serviceDate: string,
    technicianId: string,
  ): void {
    event.preventDefault();
    if (!elevatorId || !serviceDate || !technicianId) {
      this.error.set('Select an elevator, service date, and technician.');
      return;
    }
    this.api
      .scheduleAmcServiceVisit({
        elevatorId: Number(elevatorId),
        serviceDate,
        assignedTechnicianId: Number(technicianId),
      })
      .subscribe({
        next: (visit) => {
          this.visits.update((visits) => [...visits, visit].sort(this.sortVisits));
          this.scheduling.set(false);
          this.error.set('');
        },
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
  }

  protected updateSchedule(
    event: Event,
    visit: AmcServiceVisit,
    serviceDate: string,
    technicianId: string,
  ): void {
    event.preventDefault();
    if (!serviceDate || !technicianId) {
      this.error.set('Select a service date and technician.');
      return;
    }
    this.api
      .updateAmcServiceVisit(visit.id, {
        serviceDate,
        assignedTechnicianId: Number(technicianId),
      })
      .subscribe({
        next: (updated) => {
          this.replaceVisit(updated);
          this.error.set('');
        },
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
  }

  protected submitNote(event: Event, visit: AmcServiceVisit, note: string): void {
    event.preventDefault();
    if (!note.trim()) {
      this.error.set('Enter a service note before submitting it for review.');
      return;
    }
    this.api.submitAmcServiceNote(visit.id, note.trim()).subscribe({
      next: (updated) => {
        this.replaceVisit(updated);
        this.error.set('');
      },
      error: (error: unknown) => this.error.set(this.errorMessage(error)),
    });
  }

  protected completeVisit(visit: AmcServiceVisit): void {
    this.api.completeAmcServiceVisit(visit.id).subscribe({
      next: () => {
        this.visits.update((visits) => visits.filter((item) => item.id !== visit.id));
        this.loadVisits();
        this.error.set('');
      },
      error: (error: unknown) => this.error.set(this.errorMessage(error)),
    });
  }

  protected elevatorName(elevatorId: number): string {
    return (
      this.elevators().find((elevator) => elevator.id === elevatorId)?.name ??
      `Elevator ${elevatorId}`
    );
  }

  private loadVisits(): void {
    this.api.getAmcServiceVisits().subscribe({
      next: (visits) => {
        this.visits.set([...visits].sort(this.sortVisits));
        this.error.set('');
      },
      error: (error: unknown) => this.error.set(this.errorMessage(error)),
    });
  }

  private replaceVisit(updated: AmcServiceVisit): void {
    this.visits.update((visits) =>
      visits.map((visit) => (visit.id === updated.id ? updated : visit)).sort(this.sortVisits),
    );
  }

  private sortVisits(left: AmcServiceVisit, right: AmcServiceVisit): number {
    return left.serviceDate.localeCompare(right.serviceDate) || left.id - right.id;
  }

  private errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'Unable to reach the API. Check that the backend is running.';
      if (error.status === 401)
        return 'Your account could not access AMC service visits. Please sign in again.';
      if (error.status === 403) return 'You do not have permission to perform this action.';
    }
    return 'Could not load or update AMC service visits. Please try again.';
  }
}

import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, output, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from '../api.service';
import type { Elevator, Project, ServiceCall } from '../api.models';

function isErrorPayload(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

@Component({
  selector: 'app-service-call-create',
  templateUrl: './service-call-create.html',
  styleUrl: './service-call-create.css',
})
export class ServiceCallCreate implements OnInit {
  private readonly api = inject(ApiService);
  readonly cancelled = output<void>();
  readonly saved = output<ServiceCall>();
  protected readonly projects = signal<Project[]>([]);
  protected readonly elevators = signal<Elevator[]>([]);
  protected readonly projectId = signal('');
  protected readonly priority = signal<ServiceCall['priority']>('High');
  protected readonly error = signal('');
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly availableElevators = computed(() => {
    const selectedProjectId = Number(this.projectId());
    return this.elevators().filter((elevator) => elevator.projectId === selectedProjectId);
  });
  protected readonly priorities: ServiceCall['priority'][] = ['High', 'Medium', 'Low'];

  ngOnInit(): void {
    forkJoin({
      projects: this.api.getProjects(),
      elevators: this.api.getElevators(),
    }).subscribe({
      next: ({ projects, elevators }) => {
        this.projects.set(projects);
        this.elevators.set(elevators);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(this.errorMessage(error));
      },
    });
  }

  protected onProjectChange(event: Event): void {
    this.projectId.set((event.target as HTMLSelectElement).value);
  }

  protected onPriorityChange(event: Event): void {
    const selected = (event.target as HTMLSelectElement).value;
    if (this.priorities.includes(selected as ServiceCall['priority'])) {
      this.priority.set(selected as ServiceCall['priority']);
    }
  }

  protected createCall(
    event: Event,
    elevatorId: string,
    title: string,
    issue: string,
    scheduledAt: string,
  ): void {
    event.preventDefault();
    if (this.saving()) return;

    const project = this.projects().find((item) => item.id === Number(this.projectId()));
    const elevator = this.availableElevators().find((item) => item.id === Number(elevatorId));
    const trimmedTitle = title.trim();
    const trimmedIssue = issue.trim();
    if (!project || !elevator || !trimmedTitle || !trimmedIssue) {
      this.error.set(
        'Select a project and its elevator, then enter a title and issue description.',
      );
      return;
    }

    this.error.set('');
    this.saving.set(true);
    this.api
      .createServiceCall({
        projectId: project.id,
        elevatorId: elevator.id,
        title: trimmedTitle,
        issue: trimmedIssue,
        priority: this.priority(),
        status: 'Open',
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
      })
      .subscribe({
        next: (call) => {
          this.saving.set(false);
          this.saved.emit(call);
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.error.set(this.errorMessage(error));
        },
      });
  }

  private errorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) {
      return 'Could not load or create the service call. Please try again.';
    }
    if (error.status === 0) {
      return 'Unable to reach the API. Check that the backend is running.';
    }
    if (error.status === 401 || error.status === 403) {
      return 'Your session may have expired or may not have permission to create service calls. Sign in again or contact your administrator.';
    }

    const responseBody: unknown = error.error;
    const detail =
      typeof responseBody === 'string'
        ? responseBody
        : isErrorPayload(responseBody)
          ? ['message', 'detail', 'error']
              .map((key) => (key in responseBody ? responseBody[key] : undefined))
              .find((value): value is string => typeof value === 'string' && value.length > 0)
          : undefined;
    return detail
      ? `Could not create the service call: ${detail}`
      : `Could not create the service call (HTTP ${error.status}). Check the call details and your access, then try again.`;
  }
}

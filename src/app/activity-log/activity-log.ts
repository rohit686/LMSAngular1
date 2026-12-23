import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, output, signal } from '@angular/core';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import type { ActivityLog as ActivityLogEntry } from '../api.models';
import {
  activityActionLabel,
  activityDetails,
  activityStatusLabel,
} from './activity-log-presentation';

@Component({
  imports: [DatePipe],
  selector: 'app-activity-log',
  templateUrl: './activity-log.html',
  styleUrl: './activity-log.css',
})
export class ActivityLog implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  protected readonly dashboard = output<void>();
  protected readonly entries = signal<ActivityLogEntry[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly isAdmin = () => (this.auth.user()?.role ?? '').toUpperCase() === 'ADMIN';
  protected readonly actionLabel = activityActionLabel;
  protected readonly details = activityDetails;
  protected readonly statusLabel = activityStatusLabel;

  ngOnInit(): void {
    this.api.getActivityLogs().subscribe({
      next: (entries) => {
        this.entries.set(entries);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 0
            ? 'Unable to reach the API. Check that the backend is running.'
            : 'Could not load activity history. Please try again.',
        );
        this.loading.set(false);
      },
    });
  }
}

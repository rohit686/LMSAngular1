import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, HostListener, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { ApiService } from '../api.service';
import type { ActivityLog } from '../api.models';
import {
  activityActionLabel,
  activityDetails,
  activityStatusLabel,
  isNotificationActivity,
} from '../activity-log/activity-log-presentation';

@Component({
  imports: [DatePipe],
  selector: 'app-notification-center',
  styleUrl: './notification-center.css',
  templateUrl: './notification-center.html',
})
export class NotificationCenter implements OnInit, OnDestroy {
  private readonly api = inject(ApiService);
  protected readonly open = signal(false);
  protected readonly entries = signal<ActivityLog[]>([]);
  protected readonly selectedEntry = signal<ActivityLog | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected readonly actionLabel = activityActionLabel;
  protected readonly details = activityDetails;
  protected readonly statusLabel = activityStatusLabel;

  private cleanupInterval: ReturnType<typeof setInterval> | null = null;
  private readonly HOURS_24 = 24 * 60 * 60 * 1000;

  ngOnInit(): void {
    this.loadNotifications();
    this.startAutoCleanup();
  }

  ngOnDestroy(): void {
    this.stopAutoCleanup();
  }

  protected toggle(): void {
    const shouldOpen = !this.open();
    this.open.set(shouldOpen);
    if (shouldOpen) this.loadNotifications();
  }

  protected refresh(): void {
    this.loadNotifications();
  }

  protected showDetails(entry: ActivityLog): void {
    this.selectedEntry.set(entry);
  }

  protected closeDetails(): void {
    this.selectedEntry.set(null);
  }

  @HostListener('document:keydown.escape')
  protected closeOnEscape(): void {
    if (this.selectedEntry()) {
      this.closeDetails();
    } else {
      this.open.set(false);
    }
  }

  private loadNotifications(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getActivityLogs().subscribe({
      next: (entries) => {
        const notifications = entries.filter(isNotificationActivity);
        const filtered = this.filterOldNotifications(notifications);
        this.entries.set(filtered);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 0
            ? 'Unable to reach the API. Check that the backend is running.'
            : 'Could not load notifications. Please try again.',
        );
        this.loading.set(false);
      },
    });
  }

  private filterOldNotifications(notifications: ActivityLog[]): ActivityLog[] {
    const now = Date.now();
    return notifications.filter((notification) => {
      const notificationTime = new Date(notification.occurredAt).getTime();
      const ageInMs = now - notificationTime;
      return ageInMs < this.HOURS_24;
    });
  }

  private startAutoCleanup(): void {
    this.cleanupInterval = setInterval(() => {
      const current = this.entries();
      const filtered = this.filterOldNotifications(current);
      if (filtered.length !== current.length) {
        this.entries.set(filtered);
      }
    }, 60000);
  }

  private stopAutoCleanup(): void {
    if (this.cleanupInterval !== null) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }
}

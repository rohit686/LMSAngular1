import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { ApiService } from '../api.service';
import { DownloadService } from '../download.service';
import type { MediaAttachmentInfo, ServiceCall, ServiceCallUpdateInfo } from '../api.models';

export type ServiceCallStatus = ServiceCall['status'];

@Component({
  selector: 'app-service-call-details',
  templateUrl: './service-call-details.html',
  styleUrl: './service-call-details.css',
  imports: [DatePipe],
})
export class ServiceCallDetails {
  private readonly api = inject(ApiService);
  private readonly downloadService = inject(DownloadService);
  protected readonly dashboard = output<void>();
  readonly status = input<ServiceCallStatus>('Open');
  readonly serviceCalls = input<ServiceCall[]>([]);
  protected readonly serviceCall = computed(() => this.serviceCalls()[0] ?? null);
  readonly createRequested = output<void>();
  readonly updateRequested = output<void>();
  readonly statusChange = output<ServiceCallStatus>();
  protected readonly toast = signal('');

  protected closeCall(): void {
    this.statusChange.emit('Completed');
    this.showToast('Service call marked completed');
  }

  protected statusUpdates(): ServiceCallUpdateInfo[] {
    return this.serviceCall()?.statusUpdates ?? [];
  }

  protected downloadMedia(media: MediaAttachmentInfo): void {
    this.api.downloadMedia(media.id).subscribe({
      next: (blob) => {
        this.downloadService.downloadBlob(blob, media.fileName);
      },
      error: () => {
        this.toast.set('Could not download media file. Try again.');
      },
    });
  }

  protected showToast(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2600);
  }
}

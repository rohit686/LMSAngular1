import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import type { ServiceCall, Technician } from '../api.models';
import type { ServiceCallStatus } from '../service-call-details/service-call-details';
import { getTechnicianId, isAssignedToTechnician } from '../technician-access';
import { MediaAttachmentPicker } from '../media-attachment-picker/media-attachment-picker';
import type { MediaAttachments } from '../media-attachment-picker/media-attachment-picker';

interface UsedPart {
  name: string;
  quantity: number;
}

@Component({
  imports: [MediaAttachmentPicker],
  selector: 'app-service-call-status-update',
  templateUrl: './service-call-status-update.html',
  styleUrl: './service-call-status-update.css',
})
export class ServiceCallStatusUpdate implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  readonly currentStatus = input<ServiceCallStatus>('Open');
  readonly serviceCall = input<ServiceCall | null>(null);
  readonly cancelled = output<void>();
  readonly saved = output<ServiceCall>();
  protected readonly selectedStatus = signal<ServiceCallStatus>('Open');
  protected readonly workDone = signal('');
  protected readonly technicianId = signal('');
  protected readonly techniciansList = signal<Technician[]>([]);
  protected readonly parts = signal<UsedPart[]>([]);
  protected readonly media = signal<MediaAttachments>({ photos: [], voiceNotes: [] });
  protected readonly addPartOpen = signal(false);
  protected readonly toast = signal('');
  protected readonly error = signal('');
  protected readonly saving = signal(false);
  protected readonly technicianProfileId = signal<number | null>(null);
  protected readonly isTechnician = signal(
    (this.auth.user()?.role ?? '').toUpperCase() === 'TECHNICIAN',
  );

  protected readonly statuses: ServiceCallStatus[] = ['Open', 'In Progress', 'Completed'];

  protected canUpdateCall(): boolean {
    const call = this.serviceCall();
    return (
      !this.isTechnician() ||
      (call !== null && isAssignedToTechnician(call, this.technicianProfileId()))
    );
  }

  ngOnInit(): void {
    const call = this.serviceCall();
    this.selectedStatus.set(call?.status ?? this.currentStatus());
    this.workDone.set(call?.workDone ?? '');
    this.technicianId.set(call?.assignedTechnicianId?.toString() ?? '');
    this.parts.set(
      call?.partsUsed?.map((part) => ({ name: part.itemName, quantity: part.quantity })) ?? [],
    );
    if (this.isTechnician()) {
      this.api.getTechnicians().subscribe({
        next: (technicians) => {
          const technicianId = getTechnicianId(this.auth.user(), technicians);
          this.technicianProfileId.set(technicianId);
          if (technicianId === null) {
            this.error.set(
              'No technician profile matches your account. Contact your administrator.',
            );
          } else if (call && !isAssignedToTechnician(call, technicianId)) {
            this.error.set('You can only update service calls assigned to you.');
          }
        },
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
    } else {
      this.api.getTechnicians().subscribe({
        next: (technicians) => this.techniciansList.set(technicians),
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
    }
  }

  protected onStatusChange(event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    if (this.statuses.includes(status as ServiceCallStatus)) {
      this.selectedStatus.set(status as ServiceCallStatus);
    }
  }

  protected onTechnicianChange(event: Event): void {
    this.technicianId.set((event.target as HTMLSelectElement).value);
  }

  protected onWorkDoneChange(event: Event): void {
    this.workDone.set((event.target as HTMLTextAreaElement).value);
  }

  protected removePart(index: number): void {
    this.parts.update((parts) => parts.filter((_, partIndex) => partIndex !== index));
  }

  protected addPart(event: Event, name: string, quantity: string): void {
    event.preventDefault();
    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity);
    if (!trimmedName || !Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      this.error.set('Enter a part name and positive whole-number quantity.');
      return;
    }

    this.parts.update((parts) => [...parts, { name: trimmedName, quantity: parsedQuantity }]);
    this.addPartOpen.set(false);
  }

  protected saveStatus(event: Event): void {
    event.preventDefault();
    const call = this.serviceCall();
    if (!call) {
      this.error.set('No service call is selected.');
      return;
    }
    if (this.isTechnician() && !isAssignedToTechnician(call, this.technicianProfileId())) {
      this.error.set('You can only update service calls assigned to you.');
      return;
    }
    if (this.saving()) return;

    this.saving.set(true);
    const update = {
      status: this.selectedStatus(),
      workDone: this.workDone(),
      partsUsed: this.parts().map((part) => ({
        itemName: part.name,
        quantity: part.quantity,
        unit: 'Nos',
      })),
      ...(this.isTechnician()
        ? {}
        : { technicianId: this.technicianId() ? Number(this.technicianId()) : undefined }),
    };
    this.api.updateServiceCallStatus(call.id, update, this.media()).subscribe({
      next: (updated) => {
        this.saving.set(false);
        this.error.set('');
        this.saved.emit(updated);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.error.set(this.errorMessage(error));
      },
    });
  }

  protected showToast(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2600);
  }

  private errorMessage(error: unknown): string {
    return error instanceof HttpErrorResponse && error.status === 0
      ? 'Unable to reach the API. Check that the backend is running.'
      : 'Could not load or update this service call. Check your permissions and try again.';
  }
}

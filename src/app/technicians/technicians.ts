import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, output, signal } from '@angular/core';
import { ApiService } from '../api.service';
import type { Technician } from '../api.models';

@Component({
  selector: 'app-technicians',
  templateUrl: './technicians.html',
  styleUrl: './technicians.css',
})
export class Technicians implements OnInit {
  private readonly api = inject(ApiService);
  protected readonly dashboard = output<void>();
  protected readonly searchTerm = signal('');
  protected readonly addFormOpen = signal(false);
  protected readonly toast = signal('');
  protected readonly error = signal('');
  protected readonly technicians = signal<Technician[]>([]);

  protected readonly filteredTechnicians = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    return this.technicians().filter((technician) =>
      `${technician.name} ${technician.phone} ${technician.status}`.toLowerCase().includes(query),
    );
  });

  ngOnInit(): void {
    this.loadTechnicians();
  }

  private loadTechnicians(): void {
    this.api.getTechnicians().subscribe({
      next: (technicians) => {
        this.technicians.set(technicians);
        this.error.set('');
      },
      error: (error: unknown) => this.error.set(this.errorMessage(error)),
    });
  }

  protected onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected addTechnician(event: Event, name: string, phone: string, email: string): void {
    event.preventDefault();
    const fullName = name.trim();
    const phoneNumber = phone.trim();
    if (!fullName || !phoneNumber) {
      this.error.set('Enter a name and phone number.');
      return;
    }

    this.api
      .createTechnician({
        name: fullName,
        phone: phoneNumber,
        email: email.trim() || undefined,
        status: 'Available',
      })
      .subscribe({
        next: (technician) => {
          this.technicians.update((technicians) => [technician, ...technicians]);
          this.addFormOpen.set(false);
          this.error.set('');
          this.showToast('Technician added');
        },
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
  }

  protected showToast(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2600);
  }

  private errorMessage(error: unknown): string {
    return error instanceof HttpErrorResponse && error.status === 0
      ? 'Unable to reach the API. Check that the backend is running.'
      : 'Could not load or save technicians. Please try again.';
  }
}

import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, output, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from '../api.service';
import { DownloadService } from '../download.service';
import type { ContractorAccount, ContractorDailyReport, MediaAttachmentInfo, Project } from '../api.models';

@Component({
  selector: 'app-contractor-management',
  templateUrl: './contractor-management.html',
  styleUrl: './contractor-management.css',
})
export class ContractorManagement implements OnInit {
  private readonly api = inject(ApiService);
  private readonly downloadService = inject(DownloadService);
  protected readonly dashboard = output<void>();
  protected readonly contractors = signal<ContractorAccount[]>([]);
  protected readonly projects = signal<Project[]>([]);
  protected readonly newProjectIds = signal<number[]>([]);
  protected readonly assignmentProjectIds = signal<Record<number, number[]>>({});
  protected readonly selectedReviewContractorId = signal<number | null>(null);
  protected readonly selectedReviewProjectId = signal<number | null>(null);
  protected readonly createFormOpen = signal(false);
  protected readonly reviewReports = signal<ContractorDailyReport[]>([]);
  protected readonly loadingReview = signal(false);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');

  ngOnInit(): void {
    forkJoin({
      contractors: this.api.getContractors(),
      projects: this.api.getProjects(),
    }).subscribe({
      next: ({ contractors, projects }) => {
        this.contractors.set(contractors);
        this.projects.set(projects);
        this.assignmentProjectIds.set(
          Object.fromEntries(
            contractors.map((contractor) => [contractor.id, contractor.projectIds]),
          ),
        );
        const firstContractor = contractors[0];
        const firstProjectId = firstContractor?.projectIds[0] ?? null;
        this.selectedReviewContractorId.set(firstContractor?.id ?? null);
        this.selectedReviewProjectId.set(firstProjectId);
        this.loading.set(false);
        if (firstContractor && firstProjectId !== null) {
          this.loadReviewData(firstContractor.id, firstProjectId);
        }
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(this.errorMessage(error, 'Could not load contractors and projects.'));
      },
    });
  }

  protected toggleNewProject(projectId: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.newProjectIds.update((ids) =>
      checked ? [...ids, projectId] : ids.filter((id) => id !== projectId),
    );
  }

  protected openCreateForm(): void {
    this.error.set('');
    this.success.set('');
    this.createFormOpen.set(true);
  }

  protected closeCreateForm(): void {
    this.createFormOpen.set(false);
    this.newProjectIds.set([]);
  }

  protected toggleAssignmentProject(contractorId: number, projectId: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.assignmentProjectIds.update((assignments) => {
      const currentIds = assignments[contractorId] ?? [];
      return {
        ...assignments,
        [contractorId]: checked
          ? [...currentIds, projectId]
          : currentIds.filter((id) => id !== projectId),
      };
    });
  }

  protected createContractor(
    event: Event,
    email: string,
    password: string,
    fullName: string,
    phone: string,
    emailInput: HTMLInputElement,
    passwordInput: HTMLInputElement,
    nameInput: HTMLInputElement,
    phoneInput: HTMLInputElement,
  ): void {
    event.preventDefault();
    const projectIds = this.newProjectIds();
    if (this.saving() || !projectIds.length) {
      this.error.set('Select at least one project for this contractor.');
      return;
    }

    this.saving.set(true);
    this.error.set('');
    this.success.set('');
    this.api
      .createContractor({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        phone: phone.trim() || undefined,
        projectIds,
      })
      .subscribe({
        next: (contractor) => {
          this.contractors.update((items) => [...items, contractor]);
          this.assignmentProjectIds.update((assignments) => ({
            ...assignments,
            [contractor.id]: contractor.projectIds,
          }));
          this.newProjectIds.set([]);
          emailInput.value = '';
          passwordInput.value = '';
          nameInput.value = '';
          phoneInput.value = '';
          this.createFormOpen.set(false);
          this.success.set(`Contractor account created for ${contractor.fullName}.`);
          this.saving.set(false);
        },
        error: (error: unknown) => {
          this.error.set(this.errorMessage(error, 'Could not create the contractor account.'));
          this.saving.set(false);
        },
      });
  }

  protected saveProjects(contractor: ContractorAccount): void {
    if (this.saving()) return;
    this.error.set('');
    this.success.set('');
    const projectIds = this.assignmentProjectIds()[contractor.id] ?? [];
    if (!projectIds.length) {
      this.error.set('Each contractor must have at least one assigned project.');
      return;
    }
    this.saving.set(true);
    this.api.updateContractorProjects(contractor.id, projectIds).subscribe({
      next: (updated) => {
        this.contractors.update((items) =>
          items.map((item) => (item.id === updated.id ? updated : item)),
        );
        this.assignmentProjectIds.update((assignments) => ({
          ...assignments,
          [updated.id]: updated.projectIds,
        }));
        if (this.selectedReviewContractorId() === updated.id) {
          const projectId = updated.projectIds.includes(this.selectedReviewProjectId() ?? -1)
            ? this.selectedReviewProjectId()
            : (updated.projectIds[0] ?? null);
          this.selectedReviewProjectId.set(projectId);
          if (projectId !== null) this.loadReviewData(updated.id, projectId);
          else this.reviewReports.set([]);
        }
        this.success.set(`Project assignments updated for ${updated.fullName}.`);
        this.saving.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not update project assignments.'));
        this.saving.set(false);
      },
    });
  }

  protected changeReviewContractor(event: Event): void {
    const contractorId = Number((event.target as HTMLSelectElement).value);
    const contractor = this.contractors().find((item) => item.id === contractorId);
    if (!contractor) return;
    const projectId = contractor.projectIds[0] ?? null;
    this.selectedReviewContractorId.set(contractor.id);
    this.selectedReviewProjectId.set(projectId);
    if (projectId !== null) this.loadReviewData(contractor.id, projectId);
    else this.reviewReports.set([]);
  }

  protected changeReviewProject(event: Event): void {
    const projectId = Number((event.target as HTMLSelectElement).value);
    const contractorId = this.selectedReviewContractorId();
    if (contractorId === null || !Number.isInteger(projectId)) return;
    this.selectedReviewProjectId.set(projectId);
    this.loadReviewData(contractorId, projectId);
  }

  protected reviewProjects(): Project[] {
    const contractor = this.contractors().find(
      (item) => item.id === this.selectedReviewContractorId(),
    );
    return this.projects().filter((project) => contractor?.projectIds.includes(project.id));
  }

  protected reviewProjectName(projectId: number): string {
    return this.projects().find((project) => project.id === projectId)?.name ?? 'Project';
  }

  protected statusLabel(status: string): string {
    return status
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/^\w/, (letter) => letter.toUpperCase());
  }

  protected dateLabel(value?: string): string {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  }

  protected assignedProjectNames(contractor: ContractorAccount): string {
    const ids = this.assignmentProjectIds()[contractor.id] ?? [];
    return this.projects()
      .filter((project) => ids.includes(project.id))
      .map((project) => project.name)
      .join(', ');
  }

  protected downloadMedia(media: MediaAttachmentInfo): void {
    this.api.downloadMedia(media.id).subscribe({
      next: (blob) => {
        this.downloadService.downloadBlob(blob, media.fileName);
      },
      error: () => {
        this.error.set('Could not download media file. Try again.');
      },
    });
  }

  private loadReviewData(contractorId: number, projectId: number): void {
    this.loadingReview.set(true);
    this.error.set('');
    this.api.getAdminContractorDailyReports(contractorId, projectId).subscribe({
      next: (reports) => {
        this.reviewReports.set(reports);
        this.loadingReview.set(false);
      },
      error: (error: unknown) => {
        this.loadingReview.set(false);
        this.error.set(this.errorMessage(error, 'Could not load contractor project activity.'));
      },
    });
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (!(error instanceof HttpErrorResponse)) return fallback;
    if (error.status === 0) return 'Unable to reach the API. Check that the backend is running.';
    if (error.status === 401) {
      return 'Your session expired or is no longer valid. Sign in again to continue.';
    }
    if (error.status === 403) {
      return 'Your account does not have permission to manage contractors. Sign in as an administrator.';
    }
    return `${fallback} (HTTP ${error.status}).`;
  }
}

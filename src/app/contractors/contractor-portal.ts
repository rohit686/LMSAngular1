import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, output, signal, ViewChild } from '@angular/core';
import { ApiService } from '../api.service';
import type { ContractorDailyReport, Project } from '../api.models';
import { MediaAttachmentPicker } from '../media-attachment-picker/media-attachment-picker';
import type { MediaAttachments } from '../media-attachment-picker/media-attachment-picker';

type ReportStatus = ContractorDailyReport['status'];

@Component({
  imports: [MediaAttachmentPicker],
  selector: 'app-contractor-portal',
  templateUrl: './contractor-portal.html',
  styleUrl: './contractor-portal.css',
})
export class ContractorPortal implements OnInit {
  private readonly api = inject(ApiService);
  @ViewChild(MediaAttachmentPicker) private mediaPicker?: MediaAttachmentPicker;
  protected readonly signOutRequested = output<void>();
  protected readonly projects = signal<Project[]>([]);
  protected readonly selectedProject = signal<Project | null>(null);
  protected readonly dailyReports = signal<ContractorDailyReport[]>([]);
  protected readonly reportStatus = signal<ReportStatus>('IN_PROGRESS');
  protected readonly reportDate = signal(this.today());
  protected readonly media = signal<MediaAttachments>({ photos: [], voiceNotes: [] });
  protected readonly loadingProjects = signal(true);
  protected readonly loadingProjectData = signal(false);
  protected readonly savingReport = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');
  protected readonly reportStatuses: ReportStatus[] = [
    'IN_PROGRESS',
    'AT_RISK',
    'BLOCKED',
    'COMPLETED',
  ];

  ngOnInit(): void {
    this.api.getContractorProjects().subscribe({
      next: (projects) => {
        this.projects.set(projects);
        this.loadingProjects.set(false);
        if (projects.length) this.selectProject(projects[0]);
      },
      error: (error: unknown) => {
        this.loadingProjects.set(false);
        this.error.set(this.errorMessage(error, 'Could not load your assigned projects.'));
      },
    });
  }

  protected selectProject(project: Project): void {
    this.selectedProject.set(project);
    this.loadingProjectData.set(true);
    this.error.set('');
    this.success.set('');
    this.api.getContractorDailyReports(project.id).subscribe({
      next: (dailyReports) => {
        this.dailyReports.set(dailyReports);
        this.loadingProjectData.set(false);
      },
      error: (error: unknown) => {
        this.loadingProjectData.set(false);
        this.error.set(this.errorMessage(error, 'Could not load project details.'));
      },
    });
  }

  protected changeProject(event: Event): void {
    const projectId = Number((event.target as HTMLSelectElement).value);
    const project = this.projects().find((item) => item.id === projectId);
    if (project) this.selectProject(project);
  }

  protected setReportStatus(event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    if (this.reportStatuses.includes(status as ReportStatus)) {
      this.reportStatus.set(status as ReportStatus);
    }
  }

  protected setReportDate(event: Event): void {
    this.reportDate.set((event.target as HTMLInputElement).value);
  }

  protected submitDailyReport(
    event: Event,
    workCompleted: string,
    blockers: string,
    nextSteps: string,
    workInput: HTMLTextAreaElement,
    blockersInput: HTMLTextAreaElement,
    nextStepsInput: HTMLTextAreaElement,
  ): void {
    event.preventDefault();
    const project = this.selectedProject();
    if (!project || this.savingReport() || !workCompleted.trim() || !this.reportDate()) return;

    this.savingReport.set(true);
    this.error.set('');
    this.success.set('');
    this.api
      .addContractorDailyReport(
        project.id,
        {
          reportDate: this.reportDate(),
          status: this.reportStatus(),
          workCompleted: workCompleted.trim(),
          blockers: blockers.trim() || undefined,
          nextSteps: nextSteps.trim() || undefined,
        },
        this.media(),
      )
      .subscribe({
        next: (report) => {
          this.dailyReports.update((reports) => [report, ...reports]);
          this.media.set({ photos: [], voiceNotes: [] });
          this.mediaPicker?.clear();
          workInput.value = '';
          blockersInput.value = '';
          nextStepsInput.value = '';
          this.success.set('Daily project update saved.');
          this.savingReport.set(false);
        },
        error: (error: unknown) => {
          this.error.set(this.errorMessage(error, 'Could not save the daily update.'));
          this.savingReport.set(false);
        },
      });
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
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString();
  }

  protected projectStatus(project: Project): string {
    return this.statusLabel(project.status);
  }

  private today(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate(),
    ).padStart(2, '0')}`;
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (!(error instanceof HttpErrorResponse)) return fallback;
    if (error.status === 0) return 'Unable to reach the API. Check that the backend is running.';
    if (error.status === 401 || error.status === 403) {
      return 'Your account does not have access to this contractor workspace. Sign in again or contact your administrator.';
    }
    if (error.status === 404) {
      return 'This project is no longer assigned to your account. Ask your administrator to review access.';
    }
    return `${fallback} (HTTP ${error.status}).`;
  }
}

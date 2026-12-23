import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, HostListener, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApiService } from './api.service';
import { ActivityLog } from './activity-log/activity-log';
import { AmcServiceVisits } from './amc-service-visits/amc-service-visits';
import type { DashboardSummary, ServiceCall, Project } from './api.models';
import { AuthService } from './auth.service';
import { CustomerComplaints } from './customer-complaints/customer-complaints';
import { Elevators } from './elevators/elevators';
import { Login } from './login/login';
import { Operations } from './operations/operations';
import type { OperationsPage } from './operations/operations';
import { Projects } from './projects/projects';
import { ServiceCallCreate } from './service-call-create/service-call-create';
import { ServiceCallDetails } from './service-call-details/service-call-details';
import { ServiceCallStatusUpdate } from './service-call-status-update/service-call-status-update';
import type { ServiceCallStatus } from './service-call-details/service-call-details';
import { Technicians } from './technicians/technicians';
import { CustomerPortal } from './customer-portal/customer-portal';
import { ContractorManagement } from './contractors/contractor-management';
import { ContractorPortal } from './contractors/contractor-portal';
import { NotificationCenter } from './notification-center/notification-center';

type AppView =
  | 'login'
  | 'dashboard'
  | 'elevators'
  | 'amc-elevators'
  | 'amc-services'
  | 'amc-services-upcoming'
  | 'projects'
  | 'technicians'
  | 'service-call-create'
  | 'service-call'
  | 'status-update'
  | 'complaints'
  | 'operations'
  | 'activity-log'
  | 'customer-portal'
  | 'contractors'
  | 'contractor-portal';

type AppTheme = 'blue' | 'yellow';

@Component({
  imports: [
    RouterOutlet,
    ActivityLog,
    AmcServiceVisits,
    CustomerComplaints,
    Elevators,
    Login,
    Operations,
    Projects,
    ServiceCallCreate,
    ServiceCallDetails,
    ServiceCallStatusUpdate,
    Technicians,
    CustomerComplaints,
    CustomerPortal,
    ContractorManagement,
    ContractorPortal,
    NotificationCenter,
  ],
  host: {
    '[attr.data-theme]': 'theme()',
  },
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly api = inject(ApiService);
  protected readonly auth = inject(AuthService);
  protected readonly view = signal<AppView>('login');
  protected readonly operationsPage = signal<OperationsPage>('stock');
  protected readonly serviceCallStatus = signal<ServiceCallStatus>('Open');
  protected readonly selectedComplaintCall = signal<ServiceCall | null>(null);
  protected readonly returnToComplaintsAfterCreate = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly moreOpen = signal(false);
  protected readonly theme = signal<AppTheme>(this.readTheme());
  protected readonly showAllService = signal(false);
  protected readonly toast = signal('');
  protected readonly dashboardData = signal<DashboardSummary | null>(null);
  protected readonly allProjects = signal<Project[]>([]);
  protected readonly projectsInProgressList = computed(() =>
    (this.allProjects() ?? []).filter(
      (project) =>
        project.status === 'IN_PROGRESS' || project.status === 'In Progress',
    ).slice(0, 3),
  );
  protected readonly selectedServiceCall = computed(
    () => this.selectedComplaintCall() ?? this.dashboardData()?.nonAmcServiceCallsList[0] ?? null,
  );
  protected readonly serviceCallPreview = computed(() =>
    (this.dashboardData()?.nonAmcServiceCallsList ?? []).slice(0, 2).map((call) => ({
      call,
      title: call.title || call.callNumber,
      description: call.issue || call.title || 'No description provided.',
      status: call.status === 'Completed' ? 'Resolved' : call.status,
    })),
  );
  protected readonly complaintPreview = computed(() =>
    (this.dashboardData()?.amcCustomerComplaints ?? []).slice(0, 2).map((complaint) => ({
      id: complaint.id,
      title: complaint.title,
      description: complaint.description || complaint.issueType,
      status: complaint.status,
    })),
  );
  protected readonly dashboardError = signal('');
  protected readonly metrics = computed(() => {
    const data = this.dashboardData();
    return [
      {
        label: 'Total Projects',
        value: data?.totalProjects ?? 0,
        note: 'Across all sites',
        icon: '▥',
        color: 'blue',
        noteColor: 'muted',
      },
      {
        label: 'Projects In Progress',
        value: data?.projectsInProgress ?? 0,
        note: 'Currently active',
        icon: '✓',
        color: 'orange',
        noteColor: 'positive',
      },
      {
        label: 'Total Elevators',
        value: data?.totalElevators ?? 0,
        note: 'Across all projects',
        icon: '⌕',
        color: 'purple',
        noteColor: 'muted',
      },
      {
        label: 'Active Elevators',
        value: data?.activeElevators ?? 0,
        note: 'In service',
        icon: '◷',
        color: 'green',
        noteColor: 'positive',
      },
      {
        label: 'Active AMC Elevators',
        value: data?.activeAmcElevators ?? 0,
        note: 'Under AMC',
        icon: '🔧',
        color: 'teal',
        noteColor: 'muted',
      },
      {
        label: 'Upcoming AMC Services',
        value: data?.upcomingAmcServices ?? 0,
        note: 'Due in 10 days',
        icon: '◷',
        color: 'blue',
        noteColor: 'warning',
      },
      {
        label: 'Open Service Calls',
        value: data?.openServiceCalls ?? 0,
        note: 'Currently active',
        icon: '☏',
        color: 'red',
        noteColor: 'negative',
      },
      {
        label: 'Non-AMC Services',
        value: data?.nonAmcServiceCalls ?? 0,
        note: 'Outside maintenance contract',
        icon: '○',
        color: 'orange',
        noteColor: 'muted',
      },
      {
        label: 'Low Stock Items',
        value: data?.lowStockItems ?? 0,
        note: 'Requires attention',
        icon: '▤',
        color: 'navy',
        noteColor: 'warning',
      },
    ];
  });
  protected readonly actions = [
    { label: 'AMC Elevators', message: 'AMC Elevators opened', icon: '▣', color: 'blue' },
    { label: 'Log Service Call', message: 'Service call form opened', icon: '⌕', color: 'orange' },
    { label: 'Create Inventory', message: 'Inventory form opened', icon: '▤', color: 'green' },
    { label: 'Create Quotation', message: 'Quotation form opened', icon: '▧', color: 'purple' },
  ];
  protected readonly visibleServices = computed(() => {
    const calls = this.dashboardData()?.nonAmcServiceCallsList ?? [];
    return (this.showAllService() ? calls : calls.slice(0, 3)).map((call) => ({
      building: call.title || call.callNumber,
      details: `${call.callNumber} · ${call.status}`,
      priority: call.priority,
      priorityClass: call.priority.toLowerCase(),
    }));
  });
  protected readonly isMoreView = computed(
    () =>
      this.view() === 'elevators' ||
      this.view() === 'amc-elevators' ||
      this.view() === 'amc-services' ||
      this.view() === 'amc-services-upcoming' ||
      this.view() === 'service-call-create' ||
      this.view() === 'activity-log' ||
      this.view() === 'service-call' ||
      this.view() === 'complaints' ||
      this.view() === 'contractors' ||
      this.view() === 'status-update' ||
      (this.view() === 'operations' &&
        this.operationsPage() !== 'stock' &&
        this.operationsPage() !== 'add-stock'),
  );

  private toastTimer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.navigate(this.authenticatedView());
      if (!this.isCustomer() && !this.isTechnician() && !this.isContractor()) this.loadDashboard();
    }
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected openMetric(label: string): void {
    switch (label) {
      case 'Total Projects':
        this.navigate('projects');
        break;
      case 'Projects In Progress':
        this.navigate('projects');
        break;
      case 'Total Elevators':
        this.navigate('elevators');
        break;
      case 'Active AMC Elevators':
        this.navigate('amc-elevators');
        break;
      case 'Non-AMC Services':
        this.showAllService.set(true);
        this.navigate('service-call');
        break;
      case 'Upcoming AMC Services':
        this.navigate('amc-services-upcoming');
        break;
    }
  }

  protected setThemeFromEvent(event: Event): void {
    this.setTheme((event.target as HTMLSelectElement).value);
  }

  protected setTheme(theme: string): void {
    if (theme !== 'blue' && theme !== 'yellow') {
      throw new Error(`Unsupported application theme: ${theme}`);
    }

    this.theme.set(theme);
    localStorage.setItem('lms_color_theme', theme);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  protected closeMenuOnEscape(): void {
    this.closeMenu();
  }

  protected navigate(view: AppView): void {
    if (this.isContractor() && view !== 'contractor-portal') {
      view = 'contractor-portal';
    } else if (this.isCustomer() && view !== 'customer-portal') {
      view = 'customer-portal';
    } else if (
      this.isTechnician() &&
      view !== 'complaints' &&
      view !== 'status-update' &&
      view !== 'amc-services'
    ) {
      view = 'complaints';
    }
    this.view.set(view);
    this.menuOpen.set(false);
    this.moreOpen.set(false);
    if (view === 'dashboard' && this.auth.isAuthenticated()) {
      this.loadDashboard();
    }
  }

  protected openOperations(page: OperationsPage): void {
    this.operationsPage.set(page);
    this.navigate('operations');
  }

  protected openAmcContracts(): void {
    this.navigate('amc-elevators');
  }

  protected updateServiceCallStatus(status: ServiceCall['status']): void {
    const call = this.selectedServiceCall();
    if (!call) {
      this.notify('No service call is selected.');
      return;
    }

    this.api.updateServiceCallStatus(call.id, { status }).subscribe({
      next: (updated) => {
        this.updateDashboardCall(updated);
        this.serviceCallStatus.set(updated.status);
      },
      error: () =>
        this.notify('Could not update the service call. Check your permissions and try again.'),
    });
  }

  protected handleServiceCallSaved(call: ServiceCall): void {
    const returnToComplaints = this.selectedComplaintCall() !== null;
    this.updateDashboardCall(call);
    this.serviceCallStatus.set(call.status);
    this.selectedComplaintCall.set(null);
    this.navigate(returnToComplaints ? 'complaints' : 'service-call');
  }

  protected handleServiceCallCreated(call: ServiceCall): void {
    this.dashboardData.update((data) =>
      data
        ? {
            ...data,
            openServiceCalls: data.openServiceCalls + (call.status === 'Open' ? 1 : 0),
            recentServiceCalls: [
              call,
              ...data.recentServiceCalls.filter((existing) => existing.id !== call.id),
            ],
          }
        : data,
    );
    this.returnToComplaintsAfterCreate.set(false);
    this.serviceCallStatus.set(call.status);
    this.navigate('service-call');
  }

  protected handleComplaintCreate(): void {
    this.returnToComplaintsAfterCreate.set(true);
    this.navigate('service-call-create');
  }

  protected cancelServiceCallCreate(): void {
    const returnToComplaints = this.returnToComplaintsAfterCreate();
    this.returnToComplaintsAfterCreate.set(false);
    this.navigate(returnToComplaints ? 'complaints' : 'service-call');
  }

  protected handleComplaintReassign(call: ServiceCall): void {
    this.selectedComplaintCall.set(call);
    this.serviceCallStatus.set(call.status);
    this.navigate('status-update');
  }

  protected cancelStatusUpdate(): void {
    this.navigate(this.selectedComplaintCall() ? 'complaints' : 'service-call');
  }

  protected signOut(): void {
    this.auth.logout();
    this.dashboardData.set(null);
    this.navigate('login');
  }

  protected isCustomer(): boolean {
    return (this.auth.user()?.role ?? '').toUpperCase() === 'CUSTOMER';
  }

  protected isTechnician(): boolean {
    return (this.auth.user()?.role ?? '').toUpperCase() === 'TECHNICIAN';
  }

  protected isContractor(): boolean {
    return (this.auth.user()?.role ?? '').toUpperCase() === 'CONTRACTOR';
  }

  protected handleAuthenticated(): void {
    const view = this.authenticatedView();
    this.navigate(view);
    if (view === 'dashboard') this.loadDashboard();
  }

  protected notify(message: string): void {
    this.toast.set(message);
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => this.toast.set(''), 2600);
  }

  private loadDashboard(): void {
    this.dashboardError.set('');
    this.api.getDashboard().subscribe({
      next: (summary) => this.dashboardData.set(summary),
      error: (error: unknown) => {
        this.dashboardError.set(
          error instanceof HttpErrorResponse && error.status === 0
            ? 'Unable to reach the API. Check that the backend is running.'
            : 'Could not load dashboard data. Please try again.',
        );
      },
    });
    this.api.getProjects().subscribe({
      next: (projects) => this.allProjects.set(projects),
    });
  }

  private authenticatedView(): AppView {
    if (this.isCustomer()) return 'customer-portal';
    if (this.isContractor()) return 'contractor-portal';
    if (this.isTechnician()) return 'complaints';
    return 'dashboard';
  }

  private readTheme(): AppTheme {
    return localStorage.getItem('lms_color_theme') === 'yellow' ? 'yellow' : 'blue';
  }

  private updateDashboardCall(updated: ServiceCall): void {
    this.dashboardData.update((data) =>
      data
        ? {
            ...data,
            recentServiceCalls: data.recentServiceCalls.map((call) =>
              call.id === updated.id ? updated : call,
            ),
          }
        : data,
    );
  }
}

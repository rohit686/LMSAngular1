import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ApiService } from './api.service';
import { createApiMock } from './test-support/api.mock';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: ApiService, useValue: createApiMock() }],
    }).compileComponents();
  });

  async function createLoggedInFixture(emailAddress = 'admin@example.com') {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const email = compiled.querySelector<HTMLInputElement>('#login-email')!;
    const password = compiled.querySelector<HTMLInputElement>('#login-password')!;
    email.value = emailAddress;
    email.dispatchEvent(new Event('input', { bubbles: true }));
    password.value = 'secret';
    password.dispatchEvent(new Event('input', { bubbles: true }));
    compiled
      .querySelector<HTMLFormElement>('.login-form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  function clickMainMenuItem(element: HTMLElement, label: string): void {
    const button = [...element.querySelectorAll<HTMLButtonElement>('.menu-panel .menu-item')].find(
      (item) => item.textContent?.includes(label),
    );
    if (!button) {
      throw new Error(`Main menu item not found: ${label}`);
    }
    button.click();
  }

  it('shows login first and restores the dashboard after API authentication', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('app-login')).toBeTruthy();
    expect(compiled.querySelector('.global-bottom-nav')).toBeFalsy();

    const loggedIn = await createLoggedInFixture();
    const appElement = loggedIn.nativeElement as HTMLElement;
    expect(appElement.querySelector('app-login')).toBeFalsy();
    expect(appElement.querySelector('.global-bottom-nav')).toBeTruthy();

    appElement.querySelector<HTMLButtonElement>('[aria-label="More navigation options"]')?.click();
    loggedIn.detectChanges();
    appElement.querySelector<HTMLButtonElement>('.global-more-panel button:last-child')?.click();
    loggedIn.detectChanges();

    expect(appElement.querySelector('app-login')).toBeTruthy();
    expect(appElement.querySelector('.global-bottom-nav')).toBeFalsy();
    expect(localStorage.getItem('lms_access_token')).toBeNull();
  });

  it('switches and remembers the application color theme', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const themeSelect = compiled.querySelector<HTMLSelectElement>('#application-theme')!;

    expect(themeSelect.value).toBe('blue');
    themeSelect.value = 'yellow';
    themeSelect.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(compiled.getAttribute('data-theme')).toBe('yellow');
    expect(localStorage.getItem('lms_color_theme')).toBe('yellow');

    fixture.destroy();
    const restoredFixture = TestBed.createComponent(App);
    await restoredFixture.whenStable();

    expect(restoredFixture.nativeElement.getAttribute('data-theme')).toBe('yellow');
  });

  it('routes contractor accounts into the scoped contractor workspace', async () => {
    const api = createApiMock();
    const getDashboard = vi.fn(api.getDashboard);
    TestBed.overrideProvider(ApiService, {
      useValue: {
        ...api,
        getDashboard,
        login: () =>
          of({
            accessToken: 'contractor-token',
            tokenType: 'Bearer',
            expiresIn: 3600,
            user: {
              id: 21,
              email: 'contractor@example.com',
              fullName: 'Test Contractor',
              role: 'CONTRACTOR',
            },
          }),
      },
    });

    const fixture = await createLoggedInFixture('contractor@example.com');
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('app-contractor-portal')).toBeTruthy();
    expect(compiled.querySelector('app-contractor-management')).toBeFalsy();
    expect(compiled.querySelector('.global-bottom-nav')).toBeFalsy();
    expect(getDashboard).not.toHaveBeenCalled();
  });

  it('opens contractor account and project management from the admin menu', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;

    compiled.querySelector<HTMLButtonElement>('.menu-button')?.click();
    fixture.detectChanges();
    clickMainMenuItem(compiled, 'Contractors');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('app-contractor-management')).toBeTruthy();
    expect(compiled.querySelector('[aria-label="Create contractor"]')).toBeTruthy();
    expect(compiled.textContent).not.toContain('Create a contractor login');
    compiled.querySelector<HTMLButtonElement>('[aria-label="Create contractor"]')!.click();
    fixture.detectChanges();
    expect(compiled.textContent).toContain('Create a contractor login');
    expect(compiled.textContent).toContain('Daily project reports');
  });

  it('opens and closes the main navigation drawer', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;
    const menuButton = compiled.querySelector<HTMLButtonElement>('.menu-button')!;
    const menu = compiled.querySelector<HTMLElement>('#main-navigation')!;

    menuButton.click();
    fixture.detectChanges();

    expect(menuButton.getAttribute('aria-expanded')).toBe('true');
    expect(menu.classList.contains('open')).toBe(true);
    expect(compiled.querySelector('.menu-backdrop')?.classList.contains('open')).toBe(true);

    compiled.querySelector<HTMLButtonElement>('.menu-close')?.click();
    fixture.detectChanges();
    expect(menu.classList.contains('open')).toBe(false);

    menuButton.click();
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(menu.classList.contains('open')).toBe(false);
  });

  it('renders live dashboard summary data', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Test Admin');
    expect(compiled.querySelectorAll('.metric-card')).toHaveLength(7);
    expect(compiled.querySelectorAll('.action-button')).toHaveLength(4);
    expect(compiled.textContent).toContain('5');
  });

  it('opens the projects list and a project from the Total Projects metric', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;

    compiled.querySelector<HTMLElement>('[aria-label="Open projects"]')?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('app-projects')).toBeTruthy();
    expect(compiled.querySelectorAll('.project-card')).toHaveLength(5);

    compiled
      .querySelector<HTMLElement>('[aria-label="View project details for ABC Tower"]')
      ?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('#project-details-title')?.textContent).toContain('ABC Tower');
  });

  it('opens the full elevator list from the Total Elevators metric', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;

    compiled.querySelector<HTMLElement>('[aria-label="Open elevators"]')?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('app-elevators')).toBeTruthy();
    expect(compiled.querySelectorAll('.elevator-card')).toHaveLength(3);
  });

  it('opens upcoming AMC services from the dashboard tile', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;

    compiled.querySelector<HTMLElement>('[aria-label="Open upcoming AMC services"]')?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('app-amc-service-visits')).toBeTruthy();
    expect(compiled.textContent).toContain('Upcoming AMC services');
  });

  it('shows only elevators under AMC from the AMC Project dashboard action', async () => {
    const api = createApiMock();
    TestBed.overrideProvider(ApiService, {
      useValue: {
        ...api,
        getActiveAmcElevators: () =>
          of([
            {
              id: 91,
              name: 'Covered Lift',
              projectId: 1,
              status: 'MAINTENANCE',
              installationStatus: 'IN_PROGRESS',
            },
          ]),
      },
    });
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;
    const amcAction = [...compiled.querySelectorAll<HTMLButtonElement>('.action-button')].find(
      (button) => button.textContent?.includes('AMC Project'),
    );
    amcAction?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('app-elevators')).toBeTruthy();
    expect(compiled.querySelectorAll('.elevator-card')).toHaveLength(1);
    expect(compiled.querySelector('.elevator-card')?.textContent).toContain('Covered Lift');
    expect(compiled.querySelector('.elevator-card')?.textContent).not.toContain('Uncovered Lift');
  });

  it('shows activity from contractor, technician, and customer accounts in notifications', async () => {
    const api = createApiMock();
    TestBed.overrideProvider(ApiService, {
      useValue: {
        ...api,
        getActivityLogs: () =>
          of([
            {
              id: 1,
              userId: 21,
              userEmail: 'contractor@example.com',
              userFullName: 'Casey Contractor',
              userRole: 'CONTRACTOR',
              action: 'CREATE_DAILY_REPORT',
              resource: '/api/contractor/projects/4/daily-reports',
              statusCode: 201,
              occurredAt: '2025-11-15T10:00:00Z',
              details: 'Completed the elevator inspection.',
              newStatus: 'AT_RISK',
            },
            {
              id: 2,
              userId: 22,
              userEmail: 'technician@example.com',
              userFullName: 'Taylor Technician',
              userRole: 'TECHNICIAN',
              action: 'UPDATE_SERVICE_CALL',
              resource: '/api/service-calls/12/status',
              statusCode: 200,
              occurredAt: '2025-11-15T10:01:00Z',
              previousStatus: 'IN_PROGRESS',
              newStatus: 'COMPLETED',
              currentStatus: 'COMPLETED',
              projectName: 'Riverside Plaza',
              elevatorName: 'Lift 01',
              location: 'North Tower, Level 1',
            },
            {
              id: 3,
              userId: 23,
              userEmail: 'customer@example.com',
              userFullName: 'Chris Customer',
              userRole: 'CUSTOMER',
              action: 'CREATE_COMPLAINT',
              resource: '/api/customer-portal/complaints',
              statusCode: 201,
              occurredAt: '2025-11-15T10:02:00Z',
              newStatus: 'OPEN',
            },
            {
              id: 4,
              userId: 1,
              userEmail: 'admin@example.com',
              userFullName: 'Test Admin',
              userRole: 'ADMIN',
              action: 'LOGIN',
              resource: '/api/auth/login',
              statusCode: 200,
              occurredAt: '2025-11-15T10:03:00Z',
            },
            {
              id: 5,
              userId: 22,
              userEmail: 'technician@example.com',
              userFullName: 'Taylor Technician',
              userRole: 'TECHNICIAN',
              action: 'UPDATE',
              resource: 'PATCH /api/service-calls/12/status',
              statusCode: 200,
              occurredAt: '2025-11-15T10:04:00Z',
            },
          ]),
      },
    });

    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;
    const notificationButton = compiled.querySelector<HTMLButtonElement>('.notification-button')!;
    notificationButton.click();
    fixture.detectChanges();

    expect(compiled.querySelectorAll('.notification-entry')).toHaveLength(3);
    expect(compiled.querySelector('.notification-panel')?.textContent).toContain(
      'Casey Contractor',
    );
    expect(compiled.querySelector('.notification-panel')?.textContent).toContain(
      'Taylor Technician',
    );
    expect(compiled.querySelector('.notification-panel')?.textContent).toContain('Chris Customer');
    expect(compiled.querySelector('.notification-panel')?.textContent).toContain(
      'Submitted a project update',
    );
    expect(compiled.querySelector('.notification-panel')?.textContent).toContain(
      'Completed the elevator inspection.',
    );
    expect(compiled.querySelector('.notification-panel')?.textContent).toContain(
      'Updated service call status',
    );
    expect(compiled.querySelector('.notification-panel')?.textContent).toContain(
      'Status updated: In Progress → Completed',
    );
    expect(compiled.querySelector('.notification-panel')?.textContent).toContain('Status: Open');
    expect(compiled.querySelector('.notification-panel')?.textContent).toContain(
      'Project: Riverside Plaza',
    );
    expect(compiled.querySelector('.notification-panel')?.textContent).toContain('Lift: Lift 01');
    expect(compiled.querySelector('.notification-panel')?.textContent).not.toContain('Signed in');
    expect(compiled.querySelector('.notification-panel')?.textContent).not.toContain('/api/');
    expect(compiled.querySelector('.notification-entry time')?.getAttribute('datetime')).toBe(
      '2025-11-15T10:00:00Z',
    );
    compiled.querySelectorAll<HTMLButtonElement>('.notification-entry')[1].click();
    fixture.detectChanges();

    const details = compiled.querySelector<HTMLElement>('[role="dialog"]');
    expect(details?.textContent).toContain('Riverside Plaza');
    expect(details?.textContent).toContain('Lift 01');
    expect(details?.textContent).toContain('North Tower, Level 1');
    expect(details?.textContent).toContain('In Progress → Completed');
    expect(details?.textContent).toContain('Current status');
    expect(details?.textContent).toContain('Updated at');
    expect(details?.querySelector('time')?.getAttribute('datetime')).toBe('2025-11-15T10:01:00Z');
    expect(notificationButton.getAttribute('aria-expanded')).toBe('true');
  });

  it('navigates to API-backed projects, technicians, and elevators', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;

    compiled.querySelector<HTMLButtonElement>('.menu-button')?.click();
    fixture.detectChanges();
    clickMainMenuItem(compiled, 'Technicians');
    fixture.detectChanges();
    expect(compiled.querySelector('app-technicians')).toBeTruthy();
    expect(compiled.querySelectorAll('.technician-card')).toHaveLength(5);

    compiled.querySelector<HTMLButtonElement>('.global-bottom-nav [aria-label="Home"]')?.click();
    fixture.detectChanges();
    compiled.querySelector<HTMLButtonElement>('.menu-button')?.click();
    fixture.detectChanges();
    clickMainMenuItem(compiled, 'Elevators');
    fixture.detectChanges();
    expect(compiled.querySelector('app-elevators')).toBeTruthy();
    expect(compiled.querySelectorAll('.elevator-card')).toHaveLength(3);

    compiled.querySelector<HTMLButtonElement>('.global-bottom-nav [aria-label="Home"]')?.click();
    fixture.detectChanges();
    compiled.querySelector<HTMLButtonElement>('.menu-button')?.click();
    fixture.detectChanges();
    clickMainMenuItem(compiled, 'Projects');
    fixture.detectChanges();
    expect(compiled.querySelector('app-projects')).toBeTruthy();
    expect(compiled.querySelectorAll('.project-card')).toHaveLength(5);
  });

  it('opens a service call from the dashboard data', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;

    compiled.querySelector<HTMLButtonElement>('.menu-button')?.click();
    fixture.detectChanges();
    clickMainMenuItem(compiled, 'Service calls');
    fixture.detectChanges();

    expect(compiled.querySelector('app-service-call-details')).toBeTruthy();
    expect(compiled.querySelector('#call-number')?.textContent).toContain('SC-2025-00045');
  });

  it('limits technicians to their assigned service calls and update screen', async () => {
    const assignedComplaint = {
      id: '31',
      complaintNumber: 'CMP-TECH-31',
      title: 'Assigned complaint',
      issueType: 'Door issue',
      description: 'Technician-only customer complaint.',
      status: 'Open' as const,
      priority: 'HIGH' as const,
      customer: 'Test Customer',
      building: 'Test Building',
      elevator: 'Lift T-01',
      dateTime: '2025-11-01T10:00:00',
      assignedTechnicianId: 2,
      assignedTo: 'Technician User',
    };
    const otherComplaint = {
      ...assignedComplaint,
      id: '32',
      complaintNumber: 'CMP-TECH-32',
      assignedTechnicianId: 3,
      assignedTo: 'Other Technician',
    };
    const assignedCall = {
      id: 21,
      callNumber: 'SC-TECH-21',
      projectId: 1,
      elevatorId: 1,
      title: 'Assigned repair',
      issue: 'Technician-only service call.',
      priority: 'High' as const,
      status: 'Open' as const,
      assignedTechnicianId: 2,
    };
    const otherCall = {
      ...assignedCall,
      id: 22,
      callNumber: 'SC-TECH-22',
      assignedTechnicianId: 3,
      title: 'Other technician repair',
    };
    const api = {
      ...createApiMock(),
      login: () =>
        of({
          accessToken: 'technician-token',
          tokenType: 'Bearer',
          expiresIn: 3600,
          user: {
            id: 20,
            email: 'tech@example.com',
            fullName: 'Technician User',
            role: 'TECHNICIAN',
          },
        }),
      getTechnicians: () =>
        of([
          {
            id: 2,
            name: 'Technician User',
            email: 'tech@example.com',
            phone: '555-0100',
            status: 'Available' as const,
          },
          {
            id: 3,
            name: 'Other Technician',
            email: 'other@example.com',
            phone: '555-0101',
            status: 'Available' as const,
          },
        ]),
      getCustomerComplaints: () => of([assignedComplaint, otherComplaint]),
      getProjectServiceCalls: (projectId: number) =>
        of(projectId === 1 ? [assignedCall, otherCall] : []),
      getDashboard: vi.fn(createApiMock().getDashboard),
    };
    TestBed.overrideProvider(ApiService, { useValue: api });

    const fixture = await createLoggedInFixture('tech@example.com');
    const compiled = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('h1')?.textContent).toContain('My Assigned Tasks');
    expect(compiled.querySelectorAll('.complaint-card')).toHaveLength(2);
    expect(compiled.textContent).toContain('SC-TECH-21');
    expect(compiled.textContent).not.toContain('SC-TECH-22');
    expect(compiled.textContent).toContain('CMP-TECH-31');
    expect(compiled.textContent).not.toContain('CMP-TECH-32');
    expect(compiled.querySelector('nav[aria-label="Technician navigation"]')).toBeTruthy();
    expect(api.getDashboard).not.toHaveBeenCalled();

    [...compiled.querySelectorAll<HTMLButtonElement>('.complaint-card')]
      .find((card) => card.textContent?.includes('CMP-TECH-31'))
      ?.click();
    fixture.detectChanges();

    expect(compiled.querySelector('h1')?.textContent).toContain('Complaint Details');
    expect(compiled.querySelector('#complaint-number')?.textContent).toContain('CMP-TECH-31');
    expect(compiled.querySelector('.assigned-task-note')?.textContent).toContain('Assigned to you');

    compiled.querySelector<HTMLButtonElement>('.complaints-back')?.click();
    fixture.detectChanges();

    [...compiled.querySelectorAll<HTMLButtonElement>('.complaint-card')]
      .find((card) => card.textContent?.includes('SC-TECH-21'))
      ?.click();
    fixture.detectChanges();
    compiled.querySelector<HTMLButtonElement>('.reassign-button')?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('app-service-call-status-update')).toBeTruthy();
    expect(
      [...compiled.querySelectorAll('.status-form label span')].map((label) => label.textContent),
    ).not.toContain('Technician');
  });

  it('opens API-backed complaints and shows their details', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;

    compiled.querySelector<HTMLButtonElement>('.menu-button')?.click();
    fixture.detectChanges();
    [...compiled.querySelectorAll<HTMLButtonElement>('.menu-panel button')]
      .find((button) => button.textContent?.includes('Customer complaints'))
      ?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('app-customer-complaints')).toBeTruthy();
    expect(compiled.querySelectorAll('.complaint-card')).toHaveLength(4);
    expect(compiled.textContent).toContain('CMP-001');
    expect(compiled.textContent).toContain('SC-2025-00045');

    const serviceCallComplaint = [
      ...compiled.querySelectorAll<HTMLButtonElement>('.complaint-card'),
    ].find((complaint) => complaint.textContent?.includes('SC-2025-00045'));
    serviceCallComplaint?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('#complaint-number')?.textContent).toContain('SC-2025-00045');
    expect(compiled.querySelector('.complaint-detail-card')).toBeTruthy();
  });

  it('assigns a technician to a customer complaint and updates the displayed assignee', async () => {
    const api = {
      ...createApiMock(),
      assignCustomerComplaintTechnician: vi.fn(() => of(undefined)),
    };
    TestBed.overrideProvider(ApiService, { useValue: api });

    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLButtonElement>('.menu-button')?.click();
    fixture.detectChanges();
    clickMainMenuItem(compiled, 'Customer complaints');
    await fixture.whenStable();
    fixture.detectChanges();

    const complaint = [...compiled.querySelectorAll<HTMLButtonElement>('.complaint-card')].find(
      (item) => item.textContent?.includes('CMP-001'),
    );
    complaint?.click();
    fixture.detectChanges();

    const technicianSelect = compiled.querySelector<HTMLSelectElement>(
      '.technician-assignment select',
    )!;
    technicianSelect.value = '2';
    technicianSelect.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    compiled.querySelector<HTMLButtonElement>('.reassign-button')?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(api.assignCustomerComplaintTechnician).toHaveBeenCalledWith('CMP-001', 2);
    expect(compiled.querySelector('.complaint-details')?.textContent).toContain('Amit Verma');
  });

  it('opens the service call creation form from the quick action', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;
    [...compiled.querySelectorAll<HTMLButtonElement>('.action-button')]
      .find((button) => button.textContent?.includes('Log Service Call'))
      ?.click();
    fixture.detectChanges();

    expect(compiled.querySelector('app-service-call-create')).toBeTruthy();
    expect(compiled.querySelector('h1')?.textContent).toContain('Log Service Call');
  });

  it('opens the activity log from the management menu', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;

    compiled.querySelector<HTMLButtonElement>('.menu-button')?.click();
    fixture.detectChanges();
    clickMainMenuItem(compiled, 'Activity log');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('app-activity-log')).toBeTruthy();
    expect(compiled.querySelector('#activity-log-title')?.textContent).toContain('Activity Log');
    expect(compiled.textContent).toContain('Recent activity across all users.');
  });

  it('shows a newly created service call in its details', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;
    [...compiled.querySelectorAll<HTMLButtonElement>('.action-button')]
      .find((button) => button.textContent?.includes('Log Service Call'))
      ?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const project = compiled.querySelector<HTMLSelectElement>('select[name="projectId"]')!;
    project.value = '1';
    project.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    compiled.querySelector<HTMLSelectElement>('select[name="elevatorId"]')!.value = '1';
    compiled.querySelector<HTMLInputElement>('input[name="title"]')!.value = 'Door not closing';
    compiled.querySelector<HTMLTextAreaElement>('textarea[name="issue"]')!.value =
      'The doors fail to close fully.';
    compiled
      .querySelector<HTMLFormElement>('.service-call-form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('app-service-call-details')).toBeTruthy();
    expect(compiled.querySelector('#call-number')?.textContent).toContain('SC-2025-00046');
  });

  it('navigates to API-backed inventory and quotations', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;

    compiled.querySelector<HTMLButtonElement>('.global-nav-item[aria-label="Inventory"]')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('app-operations h1')?.textContent).toContain('Stock List');
    expect(compiled.querySelectorAll('.stock-row')).toHaveLength(8);

    compiled
      .querySelector<HTMLButtonElement>('.global-bottom-nav [aria-label="More navigation options"]')
      ?.click();
    fixture.detectChanges();
    [...compiled.querySelectorAll<HTMLButtonElement>('.global-more-panel button')]
      .find((button) => button.textContent?.trim() === 'Quotations')
      ?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('app-operations h1')?.textContent).toContain('Quotations');
  });

  it('renders only service calls returned by the API', async () => {
    const fixture = await createLoggedInFixture();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.service-row')).toHaveLength(1);
    expect(compiled.textContent).toContain('SC-2025-00045');
  });
});

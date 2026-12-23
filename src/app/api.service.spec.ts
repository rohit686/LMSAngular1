import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { authInterceptor } from './auth.interceptor';
import { ApiService } from './api.service';
import type { ServiceCall } from './api.models';

describe('ApiService', () => {
  let http: HttpTestingController;
  let api: ApiService;
  let auth: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        ApiService,
        AuthService,
      ],
    });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(ApiService);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => http.verify());

  it('posts credentials to the backend login endpoint without an auth token', () => {
    api.login('operator@example.com', 'secret').subscribe();
    const request = http.expectOne('/api/auth/login');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: 'operator@example.com', password: 'secret' });
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({
      accessToken: 'token',
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: { id: 7, email: 'operator@example.com', fullName: 'Operator', role: 'ADMIN' },
    });
  });

  it('loads activity history using the authenticated session', () => {
    auth.setSession(
      'session-token',
      {
        id: 7,
        email: 'operator@example.com',
        fullName: 'Operator',
        role: 'TECHNICIAN',
      },
      3600,
      'Bearer',
    );
    api.getActivityLogs().subscribe();
    const request = http.expectOne('/api/activity-logs');

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('Authorization')).toBe('Bearer session-token');
    request.flush([]);
  });

  it('attaches the stored bearer token to protected API requests', () => {
    auth.setSession(
      'session-token',
      {
        id: 7,
        email: 'operator@example.com',
        fullName: 'Operator',
        role: 'ADMIN',
      },
      3600,
      'Bearer',
    );
    api.getDashboard().subscribe();
    const request = http.expectOne('/api/dashboard');

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('Authorization')).toBe('Bearer session-token');
    request.flush({
      totalProjects: 0,
      projectsInProgress: 0,
      totalElevators: 0,
      activeElevators: 0,
      openServiceCalls: 0,
      serviceCallsInProgress: 0,
      lowStockItems: 0,
      unpaidInvoices: 0,
      upcomingAmcServices: 0,
      recentServiceCalls: [],
    });
  });

  it('uses the token type returned by the authentication server', () => {
    auth.setSession(
      'session-token',
      {
        id: 7,
        email: 'operator@example.com',
        fullName: 'Operator',
        role: 'ADMIN',
      },
      3600,
      'Token',
    );
    api.getDashboard().subscribe();
    const request = http.expectOne('/api/dashboard');

    expect(request.request.headers.get('Authorization')).toBe('Token session-token');
    request.flush({
      totalProjects: 0,
      projectsInProgress: 0,
      totalElevators: 0,
      activeElevators: 0,
      openServiceCalls: 0,
      serviceCallsInProgress: 0,
      lowStockItems: 0,
      unpaidInvoices: 0,
      upcomingAmcServices: 0,
      recentServiceCalls: [],
    });
  });

  it('sends the authenticated session on the projects request', () => {
    auth.setSession(
      'session-token',
      {
        id: 7,
        email: 'operator@example.com',
        fullName: 'Operator',
        role: 'ADMIN',
      },
      3600,
      'Bearer',
    );
    api.getProjects().subscribe();
    const request = http.expectOne('/api/projects');

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('Authorization')).toBe('Bearer session-token');
    request.flush([]);
  });

  it('loads the active AMC elevator list from its dedicated endpoint', () => {
    api.getActiveAmcElevators().subscribe();
    const request = http.expectOne('/api/elevators/active-amc');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('updates project status without AMC dates', () => {
    const update = { status: 'COMPLETED' as const };
    api.updateProjectStatus(12, update).subscribe();
    const request = http.expectOne('/api/projects/12/status');

    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual(update);
    request.flush(null);
  });

  it('completes one elevator installation with its AMC date range', () => {
    const amcDates = { amcStartDate: '2026-12-01', amcEndDate: '2027-12-01' };
    api.completeElevatorInstallation(12, amcDates).subscribe();
    const request = http.expectOne('/api/elevators/12/installation-status');

    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ status: 'COMPLETED', ...amcDates });
    request.flush({
      id: 12,
      name: 'Lift E-12',
      projectId: 1,
      status: 'IN_PROGRESS',
      installationStatus: 'COMPLETED',
    });
  });

  it('loads AMC billing details and saves the one invoice for its contract', () => {
    const billing = {
      startDate: '2027-01-15',
      endDate: '2028-01-14',
      amount: 125000,
    };
    api.getAmcContracts().subscribe();
    const contractsRequest = http.expectOne('/api/amc-contracts');
    expect(contractsRequest.request.method).toBe('GET');
    contractsRequest.flush([]);

    api.getAmcBilling(5).subscribe();
    const detailsRequest = http.expectOne('/api/amc-contracts/5/billing');
    expect(detailsRequest.request.method).toBe('GET');
    detailsRequest.flush({ contract: {}, invoice: null, payments: [] });

    api.updateAmcBilling(5, billing).subscribe();
    const updateRequest = http.expectOne('/api/amc-contracts/5/billing');
    expect(updateRequest.request.method).toBe('PUT');
    expect(updateRequest.request.body).toEqual(billing);
    updateRequest.flush({ contract: {}, invoice: null, payments: [] });
  });

  it('sends the signed-in admin token to the AMC billing endpoint', () => {
    auth.setSession(
      'admin-token',
      {
        id: 7,
        email: 'admin@example.com',
        fullName: 'Admin',
        role: 'ADMIN',
      },
      3600,
      'Bearer',
    );
    api.getAmcBilling(5).subscribe();
    const request = http.expectOne('/api/amc-contracts/5/billing');

    expect(request.request.headers.get('Authorization')).toBe('Bearer admin-token');
    request.flush({ contract: {}, invoice: null, payments: [] });
  });

  it('keeps the session active when an AMC billing request returns 401', () => {
    auth.setSession(
      'admin-token',
      {
        id: 7,
        email: 'admin@example.com',
        fullName: 'Admin',
        role: 'ADMIN',
      },
      3600,
      'Bearer',
    );
    api.getAmcBilling(5).subscribe({ error: () => undefined });
    const request = http.expectOne('/api/amc-contracts/5/billing');

    expect(request.request.headers.get('Authorization')).toBe('Bearer admin-token');
    request.flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.isAuthenticated()).toBe(true);
    expect(localStorage.getItem('lms_access_token')).toBe('admin-token');
  });

  it('uses customer-scoped endpoints for customer portal data', () => {
    auth.setSession(
      'customer-token',
      {
        id: 8,
        email: 'customer@example.com',
        fullName: 'Customer One',
        role: 'CUSTOMER',
      },
      3600,
      'Bearer',
    );
    api.getCustomerPortalProfile().subscribe();
    api.getCustomerPortalProjects().subscribe();
    api.getCustomerPortalElevators().subscribe();
    api.getCustomerPortalAmcContracts().subscribe();
    api.getCustomerPortalBalance().subscribe();
    api.getCustomerPortalComplaints().subscribe();

    const requests = [
      ['/api/customer-portal/profile', { id: 1, name: 'Customer One' }],
      ['/api/customer-portal/projects', []],
      ['/api/customer-portal/elevators', []],
      ['/api/customer-portal/amc-contracts', []],
      ['/api/customer-portal/balance', { totalInvoiced: 100, totalPaid: 25, remainingBalance: 75 }],
      ['/api/customer-portal/complaints', []],
    ] as const;
    for (const [url, body] of requests) {
      const request = http.expectOne(url);
      expect(request.request.headers.get('Authorization')).toBe('Bearer customer-token');
      request.flush(body);
    }
  });

  it('assigns a technician to a customer complaint', () => {
    api.assignCustomerComplaintTechnician('CMP-001', 3).subscribe();
    const request = http.expectOne('/api/customer-complaints/CMP-001/assign');

    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ technicianId: 3 });
    request.flush(null);
  });

  it('keeps the session active when complaint assignment is rejected with 401', () => {
    auth.setSession(
      'session-token',
      {
        id: 7,
        email: 'operator@example.com',
        fullName: 'Operator',
        role: 'ADMIN',
      },
      3600,
      'Bearer',
    );
    api.assignCustomerComplaintTechnician('CMP-001', 3).subscribe({ error: () => undefined });
    const request = http.expectOne('/api/customer-complaints/CMP-001/assign');

    expect(request.request.headers.get('Authorization')).toBe('Bearer session-token');
    request.flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.isAuthenticated()).toBe(true);
    expect(localStorage.getItem('lms_access_token')).toBe('session-token');
  });

  it('posts complaint text and media to the customer-scoped complaint endpoint', async () => {
    auth.setSession(
      'customer-token',
      {
        id: 8,
        email: 'customer@example.com',
        fullName: 'Customer One',
        role: 'CUSTOMER',
      },
      3600,
      'Bearer',
    );
    const complaint = {
      projectId: 2,
      elevatorId: 5,
      issueType: 'Door issue',
      title: 'Door is sticking',
      description: 'The door stops before closing.',
      priority: 'HIGH' as const,
    };
    api
      .createCustomerPortalComplaint(complaint, {
        photos: ['data:image/png;base64,cGhvdG8='],
        voiceNotes: ['data:audio/webm;base64,dm9pY2U='],
      })
      .subscribe();
    const request = http.expectOne('/api/customer-portal/complaints');

    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('Authorization')).toBe('Bearer customer-token');
    const body = request.request.body as FormData;
    expect(await (body.get('complaint') as Blob).text()).toBe(JSON.stringify(complaint));
    expect(body.getAll('photos')).toEqual(['data:image/png;base64,cGhvdG8=']);
    expect(body.getAll('voiceNotes')).toEqual(['data:audio/webm;base64,dm9pY2U=']);
    request.flush({ id: 11, complaintNumber: 'CMP-011' });
  });

  it('creates contractors and updates their assigned projects through admin endpoints', () => {
    auth.setSession(
      'admin-token',
      { id: 7, email: 'admin@example.com', fullName: 'Admin', role: 'ADMIN' },
      3600,
      'Bearer',
    );
    const contractor = {
      email: 'contractor@example.com',
      password: 'ContractorPass123!',
      fullName: 'Alex Contractor',
      phone: '555-0100',
      projectIds: [2, 4],
    };
    api.getContractors().subscribe();
    api.createContractor(contractor).subscribe();
    api.updateContractorProjects(9, [4, 5]).subscribe();
    api.getAdminContractorDailyReports(9, 4).subscribe();

    const contractorRequests = http.match('/api/contractors');
    const listRequest = contractorRequests.find((request) => request.request.method === 'GET')!;
    const createRequest = contractorRequests.find((request) => request.request.method === 'POST')!;
    expect(listRequest.request.method).toBe('GET');
    listRequest.flush([]);

    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.body).toEqual(contractor);
    createRequest.flush({ id: 9, ...contractor });

    const updateRequest = http.expectOne('/api/contractors/9/projects');
    expect(updateRequest.request.method).toBe('PUT');
    expect(updateRequest.request.body).toEqual({ projectIds: [4, 5] });
    updateRequest.flush({
      id: 9,
      email: contractor.email,
      fullName: contractor.fullName,
      projectIds: [4, 5],
    });

    const reportRequest = http.expectOne('/api/contractors/9/projects/4/daily-reports');
    expect(reportRequest.request.method).toBe('GET');
    reportRequest.flush([]);
  });

  it('uses contractor-scoped endpoints for assigned projects and daily reports', () => {
    auth.setSession(
      'contractor-token',
      { id: 9, email: 'contractor@example.com', fullName: 'Contractor', role: 'CONTRACTOR' },
      3600,
      'Bearer',
    );
    api.getContractorProjects().subscribe();
    api.getContractorDailyReports(12).subscribe();
    api
      .addContractorDailyReport(12, {
        reportDate: '2026-06-18',
        status: 'IN_PROGRESS',
        workCompleted: 'Site inspection complete',
        photos: ['data:image/png;base64,cGhvdG8='],
        voiceNotes: ['data:audio/webm;base64,dm9pY2U='],
      })
      .subscribe();

    const projectRequest = http.expectOne('/api/contractor/projects');
    expect(projectRequest.request.method).toBe('GET');
    expect(projectRequest.request.headers.get('Authorization')).toBe('Bearer contractor-token');
    projectRequest.flush([]);

    const reportRequests = http.match('/api/contractor/projects/12/daily-reports');
    const reportsRequest = reportRequests.find((request) => request.request.method === 'GET')!;
    const addReportRequest = reportRequests.find((request) => request.request.method === 'POST')!;
    expect(reportsRequest.request.headers.get('Authorization')).toBe('Bearer contractor-token');
    reportsRequest.flush([]);

    expect(addReportRequest.request.method).toBe('POST');
    expect(addReportRequest.request.headers.get('Authorization')).toBe('Bearer contractor-token');
    expect(addReportRequest.request.body).toMatchObject({
      reportDate: '2026-06-18',
      status: 'IN_PROGRESS',
      workCompleted: 'Site inspection complete',
      photos: ['data:image/png;base64,cGhvdG8='],
      voiceNotes: ['data:audio/webm;base64,dm9pY2U='],
    });
    addReportRequest.flush({});
  });

  it('clears the session after the API rejects an expired token', () => {
    auth.setSession(
      'expired-token',
      {
        id: 7,
        email: 'operator@example.com',
        fullName: 'Operator',
        role: 'ADMIN',
      },
      3600,
      'Bearer',
    );
    api.getDashboard().subscribe({ error: () => undefined });
    const request = http.expectOne('/api/dashboard');

    request.flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('lms_access_token')).toBeNull();
  });

  it('does not send an expired token', () => {
    auth.setSession(
      'expired-token',
      {
        id: 7,
        email: 'operator@example.com',
        fullName: 'Operator',
        role: 'ADMIN',
      },
      3600,
      'Bearer',
    );
    localStorage.setItem('lms_token_expires_at', String(Date.now() - 1));
    api.getDashboard().subscribe({ error: () => undefined });
    const request = http.expectOne('/api/dashboard');

    expect(request.request.headers.has('Authorization')).toBe(false);
    expect(auth.isAuthenticated()).toBe(false);
    request.flush({}, { status: 401, statusText: 'Unauthorized' });
  });

  it('posts a new service call to the backend', () => {
    const serviceCall = {
      projectId: 3,
      elevatorId: 8,
      title: 'Door not closing',
      issue: 'The elevator doors fail to close fully.',
      priority: 'High' as const,
      status: 'Open' as const,
    };
    let created: ServiceCall | undefined;
    api.createServiceCall(serviceCall).subscribe((call) => (created = call));
    const request = http.expectOne('/api/service-calls');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      ...serviceCall,
      priority: 'HIGH',
      status: 'OPEN',
    });
    request.flush({
      ...serviceCall,
      priority: 'HIGH',
      status: 'OPEN',
      id: 14,
      callNumber: 'SC-2026-00014',
    });
    expect(created).toMatchObject({
      id: 14,
      callNumber: 'SC-2026-00014',
      priority: 'High',
      status: 'Open',
    });
  });

  it('sends service-call status and media as multipart form data', async () => {
    let updated: ServiceCall | undefined;
    api
      .updateServiceCallStatus(
        14,
        {
          status: 'In Progress',
          workDone: 'Door mechanism inspected.',
        },
        {
          photos: ['data:image/png;base64,cGhvdG8='],
          voiceNotes: ['data:audio/webm;base64,dm9pY2U='],
        },
      )
      .subscribe((call) => (updated = call));
    const request = http.expectOne('/api/service-calls/14/status');

    expect(request.request.method).toBe('PATCH');
    const body = request.request.body as FormData;
    expect(JSON.parse(await (body.get('update') as Blob).text())).toEqual({
      status: 'IN_PROGRESS',
      workDone: 'Door mechanism inspected.',
    });
    expect(body.getAll('photos')).toEqual(['data:image/png;base64,cGhvdG8=']);
    expect(body.getAll('voiceNotes')).toEqual(['data:audio/webm;base64,dm9pY2U=']);
    request.flush({
      id: 14,
      callNumber: 'SC-2026-00014',
      projectId: 3,
      elevatorId: 8,
      priority: 'High',
      status: 'IN_PROGRESS',
      workDone: 'Door mechanism inspected.',
    });

    expect(updated!.status).toBe('In Progress');
  });
});

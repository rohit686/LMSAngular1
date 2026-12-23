import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import type {
  AmcContract,
  AmcBillingDetails,
  AmcServiceVisit,
  ActivityLog,
  AuthResponse,
  CompleteElevatorInstallationRequest,
  ContractorAccount,
  ContractorDailyReport,
  CreateContractorDailyReportRequest,
  CreateContractorRequest,
  CreateCustomerPortalComplaintRequest,
  CreateServiceCallRequest,
  Customer,
  CustomerBalance,
  CustomerComplaint,
  CustomerPortalComplaint,
  DashboardSummary,
  Elevator,
  Invoice,
  Payment,
  Project,
  Quotation,
  ServiceCall,
  ScheduleAmcServiceVisitRequest,
  StockItem,
  Technician,
  UpdateProjectStatusRequest,
  UpdateAmcBillingRequest,
  UpdateAmcServiceVisitRequest,
} from './api.models';
import { PRESERVE_SESSION_ON_401 } from './auth.interceptor';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api';

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/login`, { email, password });
  }

  getActivityLogs() {
    return this.http.get<ActivityLog[]>(`${this.baseUrl}/activity-logs`);
  }

  getDashboard() {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard`).pipe(
      map((dashboard) => ({
        ...dashboard,
        recentServiceCalls: dashboard.recentServiceCalls.map((call) =>
          this.normalizeServiceCall(call),
        ),
      })),
    );
  }

  getCustomers() {
    return this.http.get<Customer[]>(`${this.baseUrl}/customers`);
  }

  getCustomerComplaints() {
    return this.http
      .get<CustomerComplaint[]>(`${this.baseUrl}/customer-complaints`)
      .pipe(
        map((complaints) =>
          complaints.map((complaint) => this.normalizeCustomerComplaint(complaint)),
        ),
      );
  }

  assignCustomerComplaintTechnician(id: string, technicianId: number) {
    return this.http.patch<void>(
      `${this.baseUrl}/customer-complaints/${id}/assign`,
      {
        technicianId,
      },
      {
        context: new HttpContext().set(PRESERVE_SESSION_ON_401, true),
      },
    );
  }

  getCustomerPortalProfile() {
    return this.http.get<Customer>(`${this.baseUrl}/customer-portal/profile`);
  }

  getCustomerPortalProjects() {
    return this.http.get<Project[]>(`${this.baseUrl}/customer-portal/projects`);
  }

  getCustomerPortalElevators() {
    return this.http.get<Elevator[]>(`${this.baseUrl}/customer-portal/elevators`);
  }

  getCustomerPortalAmcContracts() {
    return this.http.get<AmcContract[]>(`${this.baseUrl}/customer-portal/amc-contracts`);
  }

  getCustomerPortalBalance() {
    return this.http.get<CustomerBalance>(`${this.baseUrl}/customer-portal/balance`);
  }

  getCustomerPortalComplaints() {
    return this.http.get<CustomerPortalComplaint[]>(`${this.baseUrl}/customer-portal/complaints`);
  }

  createCustomerPortalComplaint(
    complaint: CreateCustomerPortalComplaintRequest,
    media: { photos?: string[]; voiceNotes?: string[] } = {},
  ) {
    const body = new FormData();
    body.append('complaint', new Blob([JSON.stringify(complaint)], { type: 'application/json' }));
    this.appendMedia(body, media);
    return this.http.post<CustomerPortalComplaint>(
      `${this.baseUrl}/customer-portal/complaints`,
      body,
    );
  }

  createCustomer(customer: Omit<Customer, 'id'>) {
    return this.http.post<Customer>(`${this.baseUrl}/customers`, customer);
  }

  getProjects() {
    return this.http.get<Project[]>(`${this.baseUrl}/projects`);
  }

  createProject(project: Omit<Project, 'id'>) {
    return this.http.post<Project>(`${this.baseUrl}/projects`, project);
  }

  updateProjectStatus(id: number, update: UpdateProjectStatusRequest) {
    return this.http.patch<void>(`${this.baseUrl}/projects/${id}/status`, update);
  }

  getElevators() {
    return this.http.get<Elevator[]>(`${this.baseUrl}/elevators`);
  }

  getActiveAmcElevators() {
    return this.http.get<Elevator[]>(`${this.baseUrl}/elevators/active-amc`);
  }

  getAmcContracts() {
    return this.http.get<AmcContract[]>(`${this.baseUrl}/amc-contracts`);
  }

  getAmcBilling(id: number) {
    return this.http.get<AmcBillingDetails>(`${this.baseUrl}/amc-contracts/${id}/billing`, {
      context: new HttpContext().set(PRESERVE_SESSION_ON_401, true),
    });
  }

  getAmcServiceVisits() {
    return this.http.get<AmcServiceVisit[]>(`${this.baseUrl}/amc-service-visits`, {
      context: new HttpContext().set(PRESERVE_SESSION_ON_401, true),
    });
  }

  scheduleAmcServiceVisit(request: ScheduleAmcServiceVisitRequest) {
    return this.http.post<AmcServiceVisit>(`${this.baseUrl}/amc-service-visits`, request, {
      context: new HttpContext().set(PRESERVE_SESSION_ON_401, true),
    });
  }

  updateAmcServiceVisit(id: number, request: UpdateAmcServiceVisitRequest) {
    return this.http.put<AmcServiceVisit>(`${this.baseUrl}/amc-service-visits/${id}`, request, {
      context: new HttpContext().set(PRESERVE_SESSION_ON_401, true),
    });
  }

  submitAmcServiceNote(id: number, note: string) {
    return this.http.patch<AmcServiceVisit>(
      `${this.baseUrl}/amc-service-visits/${id}/note`,
      { note },
      { context: new HttpContext().set(PRESERVE_SESSION_ON_401, true) },
    );
  }

  completeAmcServiceVisit(id: number) {
    return this.http.patch<AmcServiceVisit>(
      `${this.baseUrl}/amc-service-visits/${id}/complete`,
      {},
      { context: new HttpContext().set(PRESERVE_SESSION_ON_401, true) },
    );
  }

  updateAmcBilling(id: number, billing: UpdateAmcBillingRequest) {
    return this.http.put<AmcBillingDetails>(
      `${this.baseUrl}/amc-contracts/${id}/billing`,
      billing,
      { context: new HttpContext().set(PRESERVE_SESSION_ON_401, true) },
    );
  }

  completeElevatorInstallation(id: number, amcDates: CompleteElevatorInstallationRequest) {
    return this.http.patch<Elevator>(`${this.baseUrl}/elevators/${id}/installation-status`, {
      status: 'COMPLETED',
      ...amcDates,
    });
  }

  createElevator(elevator: Omit<Elevator, 'id'>) {
    return this.http.post<Elevator>(`${this.baseUrl}/elevators`, elevator);
  }

  getTechnicians() {
    return this.http.get<Technician[]>(`${this.baseUrl}/technicians`);
  }

  createTechnician(technician: Omit<Technician, 'id'>) {
    return this.http.post<Technician>(`${this.baseUrl}/technicians`, technician);
  }

  getContractors() {
    return this.http.get<ContractorAccount[]>(`${this.baseUrl}/contractors`);
  }

  createContractor(contractor: CreateContractorRequest) {
    return this.http.post<ContractorAccount>(`${this.baseUrl}/contractors`, contractor);
  }

  updateContractorProjects(contractorId: number, projectIds: number[]) {
    return this.http.put<ContractorAccount>(
      `${this.baseUrl}/contractors/${contractorId}/projects`,
      {
        projectIds,
      },
    );
  }

  getAdminContractorDailyReports(contractorId: number, projectId: number) {
    return this.http.get<ContractorDailyReport[]>(
      `${this.baseUrl}/contractors/${contractorId}/projects/${projectId}/daily-reports`,
    );
  }

  getContractorProjects() {
    return this.http.get<Project[]>(`${this.baseUrl}/contractor/projects`);
  }

  getContractorDailyReports(projectId: number) {
    return this.http.get<ContractorDailyReport[]>(
      `${this.baseUrl}/contractor/projects/${projectId}/daily-reports`,
    );
  }

  addContractorDailyReport(
    projectId: number,
    report: CreateContractorDailyReportRequest,
    media: { photos?: string[]; voiceNotes?: string[] } = {},
  ) {
    const body = new FormData();
    const { photos, voiceNotes, ...reportData } = report;
    body.append('report', new Blob([JSON.stringify(reportData)], { type: 'application/json' }));
    this.appendMedia(body, media);
    return this.http.post<ContractorDailyReport>(
      `${this.baseUrl}/contractor/projects/${projectId}/daily-reports`,
      body,
    );
  }

  getStockItems() {
    return this.http.get<StockItem[]>(`${this.baseUrl}/inventory`);
  }

  createStockItem(item: Omit<StockItem, 'id'>) {
    return this.http.post<StockItem>(`${this.baseUrl}/inventory`, item);
  }

  getQuotations() {
    return this.http.get<Quotation[]>(`${this.baseUrl}/quotations`);
  }

  createQuotation(quotation: Omit<Quotation, 'id'>) {
    return this.http.post<Quotation>(`${this.baseUrl}/quotations`, quotation);
  }

  updateQuotation(id: number, quotation: Omit<Quotation, 'id'>) {
    return this.http.put<Quotation>(`${this.baseUrl}/quotations/${id}`, quotation);
  }

  updateQuotationStatus(id: number, status: Quotation['status']) {
    return this.http.patch<Quotation>(`${this.baseUrl}/quotations/${id}/status`, { status });
  }

  getInvoices() {
    return this.http.get<Invoice[]>(`${this.baseUrl}/invoices`);
  }

  createInvoice(invoice: Omit<Invoice, 'id'>) {
    return this.http.post<Invoice>(`${this.baseUrl}/invoices`, invoice);
  }

  getPayments() {
    return this.http.get<Payment[]>(`${this.baseUrl}/payments`);
  }

  createPayment(
    invoiceId: number,
    payment: { amount: number; method: string; paidDate: string; reference: string },
  ) {
    return this.http.post<Payment>(`${this.baseUrl}/invoices/${invoiceId}/payments`, payment);
  }

  getProjectServiceCalls(projectId: number) {
    return this.http
      .get<ServiceCall[]>(`${this.baseUrl}/service-calls`, {
        params: { projectId },
      })
      .pipe(map((calls) => calls.map((call) => this.normalizeServiceCall(call))));
  }

  createServiceCall(serviceCall: CreateServiceCallRequest) {
    return this.http
      .post<ServiceCall>(`${this.baseUrl}/service-calls`, {
        ...serviceCall,
        priority: this.toApiServiceCallPriority(serviceCall.priority),
        status: this.toApiServiceCallStatus(serviceCall.status),
      })
      .pipe(map((call) => this.normalizeServiceCall(call)));
  }

  updateServiceCallStatus(
    id: number,
    update: {
      status: ServiceCall['status'];
      technicianId?: number;
      workDone?: string;
      partsUsed?: ServiceCall['partsUsed'];
    },
    media: { photos?: string[]; voiceNotes?: string[] } = {},
  ) {
    const body = new FormData();
    body.append(
      'update',
      new Blob(
        [
          JSON.stringify({
            ...update,
            status: this.toApiServiceCallStatus(update.status),
          }),
        ],
        { type: 'application/json' },
      ),
    );
    this.appendMedia(body, media);
    return this.http
      .patch<ServiceCall>(`${this.baseUrl}/service-calls/${id}/status`, body)
      .pipe(map((call) => this.normalizeServiceCall(call)));
  }

  downloadMedia(id: number) {
    return this.http.get(`${this.baseUrl}/media/${id}`, {
      responseType: 'blob',
    });
  }

  private appendMedia(body: FormData, media: { photos?: string[]; voiceNotes?: string[] }): void {
    media.photos?.forEach((photo) => {
      const blob = this.dataUrlToBlob(photo, 'image');
      body.append('photos', blob);
    });
    media.voiceNotes?.forEach((voiceNote) => {
      const blob = this.dataUrlToBlob(voiceNote, 'audio');
      body.append('voiceNotes', blob);
    });
  }

  private dataUrlToBlob(dataUrl: string, mediaType: 'image' | 'audio'): Blob {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mimeType = mimeMatch ? mimeMatch[1] : (mediaType === 'image' ? 'image/png' : 'audio/webm');
    const binary = atob(parts[1]);
    const array = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      array[i] = binary.charCodeAt(i);
    }
    return new Blob([array], { type: mimeType });
  }

  private toApiServiceCallStatus(status: ServiceCall['status']): string {
    return status.toUpperCase().replaceAll(' ', '_');
  }

  private toApiServiceCallPriority(priority: ServiceCall['priority']): string {
    return priority.toUpperCase();
  }

  private normalizeServiceCall(call: ServiceCall): ServiceCall {
    const normalized = call.status.toUpperCase().replaceAll(' ', '_');
    let normalizedPriority = call.priority;
    switch (call.priority.toUpperCase()) {
      case 'HIGH':
        normalizedPriority = 'High';
        break;
      case 'MEDIUM':
        normalizedPriority = 'Medium';
        break;
      case 'LOW':
        normalizedPriority = 'Low';
        break;
    }
    switch (normalized) {
      case 'OPEN':
        return { ...call, priority: normalizedPriority, status: 'Open' };
      case 'IN_PROGRESS':
        return { ...call, priority: normalizedPriority, status: 'In Progress' };
      case 'COMPLETED':
      case 'CLOSED':
        return { ...call, priority: normalizedPriority, status: 'Completed' };
      default:
        throw new Error(`Unsupported service-call status received from API: ${call.status}`);
    }
  }

  private normalizeCustomerComplaint(complaint: CustomerComplaint): CustomerComplaint {
    const normalizedStatus =
      complaint.status === 'Open' ||
      complaint.status === 'Resolved' ||
      complaint.status === 'In Progress'
        ? complaint.status
        : 'Open';

    const normalizedPriority =
      complaint.priority === 'HIGH' ||
      complaint.priority === 'MEDIUM' ||
      complaint.priority === 'LOW'
        ? complaint.priority
        : 'MEDIUM';

    return {
      ...complaint,
      status: normalizedStatus as CustomerComplaint['status'],
      priority: normalizedPriority as CustomerComplaint['priority'],
    };
  }
}

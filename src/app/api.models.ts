export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

export interface ActivityLog {
  id: number;
  userId: number | null;
  userEmail: string;
  userFullName: string | null;
  userRole?: string;
  summary?: string;
  details?: string;
  entityName?: string;
  projectName?: string;
  elevatorName?: string;
  location?: string;
  previousStatus?: string;
  newStatus?: string;
  currentStatus?: string;
  action: string;
  resource: string;
  statusCode: number;
  occurredAt: string;
}

export interface DashboardSummary {
  totalProjects: number;
  projectsInProgress: number;
  totalElevators: number;
  activeElevators: number;
  activeAmcElevators: number;
  openServiceCalls: number;
  amcServiceCalls: number;
  nonAmcServiceCalls: number;
  serviceCallsInProgress: number;
  lowStockItems: number;
  unpaidInvoices: number;
  upcomingAmcServices: number;
  recentServiceCalls: ServiceCall[];
  nonAmcServiceCallsList: ServiceCall[];
  amcCustomerComplaints: CustomerPortalComplaint[];
}

export interface Customer {
  id: number;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface Project {
  id: number;
  name: string;
  customerId: number;
  customerName?: string;
  site: string;
  contactPerson?: string;
  contactPhone?: string;
  startDate?: string;
  expectedEndDate?: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD' | 'In Progress' | 'Completed' | 'On Hold';
  description?: string;
}

export interface UpdateProjectStatusRequest {
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD';
}

export interface Elevator {
  id: number;
  name: string;
  projectId: number;
  type?: string;
  capacity?: number;
  status: 'IN_PROGRESS' | 'ACTIVE' | 'OUT_OF_SERVICE' | 'MAINTENANCE';
  installationDate?: string;
  installationStatus?: 'IN_PROGRESS' | 'COMPLETED';
}

export interface CompleteElevatorInstallationRequest {
  amcStartDate: string;
  amcEndDate: string;
}

export interface Technician {
  id: number;
  name: string;
  phone: string;
  email?: string;
  specialization?: string;
  status: 'Available' | 'On Duty' | 'On Leave';
}

export interface ContractorAccount {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  projectIds: number[];
}

export interface CreateContractorRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  projectIds: number[];
}

export interface ContractorDailyReport {
  id: number;
  projectId: number;
  reportDate: string;
  status: 'IN_PROGRESS' | 'AT_RISK' | 'BLOCKED' | 'COMPLETED';
  workCompleted: string;
  blockers?: string;
  nextSteps?: string;
  photos?: string[];
  voiceNotes?: string[];
  mediaAttachments?: MediaAttachmentInfo[];
  contractorName: string;
  createdAt: string;
}

export interface CreateContractorDailyReportRequest {
  reportDate: string;
  status: ContractorDailyReport['status'];
  workCompleted: string;
  blockers?: string;
  nextSteps?: string;
  photos?: string[];
  voiceNotes?: string[];
}

export interface ServiceCall {
  id: number;
  callNumber: string;
  projectId: number;
  elevatorId: number;
  title?: string;
  issue?: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Completed';
  assignedTechnicianId?: number;
  workDone?: string;
  scheduledAt?: string;
  createdAt?: string;
  closedAt?: string;
  partsUsed?: { itemName: string; quantity: number; unit: string }[];
  photos?: string[];
  voiceNotes?: string[];
  statusUpdates?: ServiceCallUpdateInfo[];
}

export interface CustomerComplaint {
  id: string;
  complaintNumber?: string;
  assignedTechnicianId?: number;
  title: string;
  issueType: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  customer: string;
  building: string;
  elevator: string;
  dateTime: string;
  assignedTo: string;
  phone?: string;
}

export interface CustomerPortalComplaint {
  id: number;
  complaintNumber: string;
  customerId: number;
  projectId: number;
  elevatorId?: number;
  issueType: string;
  title: string;
  description?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  assignedTechnicianId?: number;
  createdAt?: string;
  updatedAt?: string;
  resolvedAt?: string;
  photos?: string[];
  voiceNotes?: string[];
}

export interface AmcContract {
  id: number;
  contractNumber: string;
  customerId: number;
  projectId: number;
  elevatorId?: number;
  startDate: string;
  endDate: string;
  amount: number;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  notes?: string;
}

export interface AmcServiceVisit {
  id: number;
  amcContractId: number;
  elevatorId: number;
  serviceDate: string;
  assignedTechnicianId?: number;
  status: 'SCHEDULED' | 'REVIEW_PENDING' | 'COMPLETED';
  technicianNote?: string;
  technicianUpdatedAt?: string;
  completedAt?: string;
  elevator: Elevator;
  project: Project;
  technician?: Pick<Technician, 'id' | 'name' | 'email'> | null;
}

export interface ScheduleAmcServiceVisitRequest {
  elevatorId: number;
  serviceDate: string;
  assignedTechnicianId: number;
}

export interface UpdateAmcServiceVisitRequest {
  serviceDate: string;
  assignedTechnicianId: number;
}

export interface UpdateAmcBillingRequest {
  startDate: string;
  endDate: string;
  amount: number;
}

export interface AmcBillingDetails {
  contract: AmcContract;
  invoice: Invoice | null;
  payments: Payment[];
}

export interface CustomerBalance {
  totalInvoiced: number;
  totalPaid: number;
  remainingBalance: number;
}

export interface CreateCustomerPortalComplaintRequest {
  projectId: number;
  elevatorId?: number;
  issueType: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface CreateServiceCallRequest {
  projectId: number;
  elevatorId: number;
  title: string;
  issue: string;
  priority: ServiceCall['priority'];
  status: ServiceCall['status'];
  scheduledAt?: string;
}

export interface StockItem {
  id: number;
  name: string;
  category?: string;
  quantity: number;
  unit?: string;
  reorderLevel: number;
  purchaseDate?: string;
  supplier?: string;
  billNumber?: string;
  remarks?: string;
}

export interface Quotation {
  id: number;
  quoteNumber: string;
  customerId: number;
  projectId?: number;
  customerName?: string;
  site?: string;
  status: 'Sent' | 'Accepted' | 'Rejected';
  quotationDate?: string;
  validUntil?: string;
  itemsSummary?: string;
  totalAmount: number;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  customerId: number;
  projectId?: number;
  elevatorId?: number;
  amcContractId?: number;
  customerName?: string;
  site?: string;
  status: 'Paid' | 'Partial' | 'Due' | 'PAID' | 'PARTIAL' | 'DUE';
  invoiceDate?: string;
  dueDate?: string;
  amount: number;
  paidAmount: number;
  itemsSummary?: string;
}

export interface Payment {
  id: number;
  paymentNumber: string;
  invoiceId: number;
  customerId?: number;
  customerName?: string;
  amount: number;
  method?: string;
  status?: string;
  paidDate?: string;
  reference?: string;
}

export interface MediaAttachmentInfo {
  id: number;
  fileName: string;
  contentType: string;
  fileSize: number;
  url: string;
  uploadedAt: string;
}

export interface ServiceCallUpdateInfo {
  id: number;
  status: string;
  workDone?: string;
  updatedBy: string;
  updatedAt: string;
  mediaAttachments: MediaAttachmentInfo[];
}

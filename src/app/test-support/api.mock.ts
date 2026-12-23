import { of } from 'rxjs';
import type { ApiService } from '../api.service';
import type {
  AmcContract,
  AmcBillingDetails,
  AmcServiceVisit,
  AuthResponse,
  Customer,
  CustomerBalance,
  CustomerComplaint,
  CustomerPortalComplaint,
  CreateCustomerPortalComplaintRequest,
  ContractorAccount,
  ContractorDailyReport,
  CreateContractorDailyReportRequest,
  CreateContractorRequest,
  CreateServiceCallRequest,
  DashboardSummary,
  Elevator,
  Invoice,
  Payment,
  Project,
  Quotation,
  ServiceCall,
  StockItem,
  Technician,
  UpdateAmcBillingRequest,
} from '../api.models';

const customers: Customer[] = [
  {
    id: 1,
    name: 'XYZ Builders',
    company: 'XYZ Builders',
    address: 'Noida Sector 71',
    phone: '9876543210',
  },
  {
    id: 2,
    name: 'ABC Builders',
    company: 'ABC Builders',
    address: 'Noida Sector 62',
    phone: '9876543211',
  },
  {
    id: 3,
    name: 'Green Elevators',
    company: 'Green Elevators',
    address: 'Greater Noida',
    phone: '9876543212',
  },
  {
    id: 4,
    name: 'Sunrise Infra',
    company: 'Sunrise Infra',
    address: 'Noida Sector 18',
    phone: '9876543213',
  },
  {
    id: 5,
    name: 'Palm Builders',
    company: 'Palm Builders',
    address: 'Noida Sector 46',
    phone: '9876543214',
  },
];

const projects: Project[] = [
  { id: 1, name: 'ABC Tower', customerId: 1, site: 'Noida Sector 62', status: 'In Progress' },
  { id: 2, name: 'XYZ Hospital', customerId: 1, site: 'Noida Sector 37', status: 'In Progress' },
  { id: 3, name: 'Green Heights', customerId: 3, site: 'Noida Sector 50', status: 'Completed' },
  { id: 4, name: 'Sunrise Mall', customerId: 4, site: 'Noida Sector 18', status: 'On Hold' },
  { id: 5, name: 'Palm Residency', customerId: 5, site: 'Noida Sector 46', status: 'In Progress' },
];

const elevators: Elevator[] = [1, 2, 3].map((id) => ({
  id,
  name: `Lift E-0${id}`,
  projectId: 1,
  type: 'Passenger Elevator',
  capacity: 8,
  status: 'IN_PROGRESS',
  installationDate: '2025-04-05',
}));

const technicians: Technician[] = [
  'Ravi Kumar',
  'Amit Verma',
  'Suresh Singh',
  'Ajit Sharma',
  'Pankaj Yadav',
].map((name, index) => ({
  id: index + 1,
  name,
  phone: `+91 98765 4321${index}`,
  status: index === 1 ? 'On Duty' : index === 3 ? 'On Leave' : 'Available',
}));

const contractors: ContractorAccount[] = [
  {
    id: 1,
    email: 'contractor@example.com',
    fullName: 'Alex Contractor',
    phone: '+91 98765 43210',
    projectIds: [1, 2],
  },
];

const dailyReport: ContractorDailyReport = {
  id: 1,
  projectId: 1,
  reportDate: '2025-11-15',
  status: 'IN_PROGRESS',
  workCompleted: 'Site inspection completed',
  blockers: '',
  nextSteps: 'Install equipment',
  contractorName: contractors[0].fullName,
  createdAt: '2025-11-15T10:00:00',
};

const stock: StockItem[] = [
  ['Door Operator', 'Electrical', 12],
  ['Control Panel', 'Electrical', 8],
  ['VFD Drive', 'Electrical', 6],
  ['Motor 7.5kW', 'Mechanical', 3],
  ['Push Button', 'Electrical', 25],
  ['Safety Sensor', 'Electrical', 5],
  ['Steel Wire Rope', 'Mechanical', 10],
  ['Oil (Gear)', 'Consumable', 5],
].map(([name, category, quantity], index) => ({
  id: index + 1,
  name: String(name),
  category: String(category),
  quantity: Number(quantity),
  unit: 'Nos',
  reorderLevel: 5,
}));

const quotations: Quotation[] = [
  ['QTN-1024', 'Sent', 125000],
  ['QTN-1023', 'Accepted', 90000],
  ['QTN-0081', 'Accepted', 48000],
  ['QTN-1021', 'Sent', 90000],
  ['QTN-1020', 'Rejected', 45000],
].map(([quoteNumber, status, totalAmount], index) => ({
  id: index + 1,
  quoteNumber: String(quoteNumber),
  customerId: index === 2 ? 3 : 1,
  customerName: index === 2 ? 'Green Elevators' : 'XYZ Builders',
  site: 'Noida Sector 71',
  status: status as Quotation['status'],
  quotationDate: '2025-05-30',
  validUntil: '2025-06-30',
  itemsSummary: 'Elevator service',
  totalAmount: Number(totalAmount),
}));

const invoices: Invoice[] = [
  ['INV-2025-045', 'Paid', 75000, 75000],
  ['INV-2025-044', 'Partial', 125000, 50000],
  ['INV-2025-043', 'Due', 60000, 0],
  ['INV-2025-042', 'Paid', 45000, 45000],
  ['INV-2025-041', 'Due', 90000, 0],
].map(([invoiceNumber, status, amount, paidAmount], index) => ({
  id: index + 1,
  invoiceNumber: String(invoiceNumber),
  customerId: index === 0 ? 2 : 1,
  customerName: index === 0 ? 'ABC Builders' : 'XYZ Builders',
  site: 'Noida Sector 62',
  status: status as Invoice['status'],
  invoiceDate: '2025-05-18',
  dueDate: '2025-06-02',
  amount: Number(amount),
  paidAmount: Number(paidAmount),
}));

const payments: Payment[] = [75000, 50000, 20000, 45000, 40000].map((amount, index) => ({
  id: index + 1,
  paymentNumber: `PAY-2025-${String(21 - index).padStart(3, '0')}`,
  invoiceId: index + 1,
  customerId: 1,
  customerName: 'XYZ Builders',
  amount,
  method: 'Bank Transfer',
  status: index === 2 || index === 4 ? 'Pending' : 'Received',
  paidDate: '2025-05-30',
}));

const customerComplaints: CustomerComplaint[] = [
  {
    id: 'CMP-001',
    title: 'Door Issue',
    issueType: 'Door Issue',
    description: 'Door not closing properly, making grinding noise',
    status: 'Open',
    priority: 'HIGH',
    customer: 'ABC Tower (Rajesh Mehta)',
    building: 'ABC Tower',
    elevator: 'Lift E-01',
    dateTime: '2025-10-14 • 09:30 AM',
    assignedTo: 'Ravi Kumar',
  },
  {
    id: 'CMP-002',
    title: 'Display Issue',
    issueType: 'Display Issue',
    description: 'Floor display showing wrong floor number',
    status: 'In Progress',
    priority: 'MEDIUM',
    customer: 'XYZ Hospital',
    building: 'XYZ Hospital',
    elevator: 'Lift E-02',
    dateTime: '2025-10-13 • 02:15 PM',
    assignedTo: 'Ravi Kumar',
  },
  {
    id: 'CMP-003',
    title: 'Noise / Vibration',
    issueType: 'Noise / Vibration',
    description: 'Unusual vibration during operation',
    status: 'Resolved',
    priority: 'LOW',
    customer: 'Green Heights',
    building: 'Green Heights',
    elevator: 'Lift G-01',
    dateTime: '2025-10-10 • 11:00 AM',
    assignedTo: 'Ravi Kumar',
  },
];

const serviceCall: ServiceCall = {
  id: 1,
  callNumber: 'SC-2025-00045',
  projectId: 1,
  elevatorId: 1,
  title: 'Door issue',
  issue: 'Door closing slowly and making noise.',
  priority: 'High',
  status: 'Open',
};

const portalComplaint: CustomerPortalComplaint = {
  id: 1,
  complaintNumber: 'CMP-001',
  customerId: 1,
  projectId: 1,
  elevatorId: 1,
  issueType: 'Door issue',
  title: 'Door issue',
  description: 'Door closing slowly and making noise.',
  priority: 'HIGH',
  status: 'OPEN',
  createdAt: '2025-10-14T09:30:00',
};

const portalContracts: AmcContract[] = [1, 2].map((projectId) => ({
  id: projectId,
  contractNumber: `AMC-00${projectId}`,
  customerId: 1,
  projectId,
  elevatorId: projectId,
  startDate: '2025-01-01',
  endDate: '2026-12-31',
  amount: 75000,
  status: 'ACTIVE',
}));

const amcBilling = (contractId: number): AmcBillingDetails => {
  const contract = portalContracts.find((item) => item.id === contractId) ?? portalContracts[0];
  const invoice = {
    ...invoices[0],
    elevatorId: contract.elevatorId,
    amcContractId: contract.id,
  };
  return {
    contract,
    invoice,
    payments: payments.filter((payment) => payment.invoiceId === invoice.id),
  };
};

const amcVisit: AmcServiceVisit = {
  id: 1,
  amcContractId: 1,
  elevatorId: 1,
  serviceDate: '2026-01-01',
  assignedTechnicianId: 1,
  status: 'SCHEDULED',
  elevator: elevators[0],
  project: projects[0],
  technician: { id: 1, name: 'Ravi Kumar' },
};

const customerBalance: CustomerBalance = {
  totalInvoiced: 200000,
  totalPaid: 75000,
  remainingBalance: 125000,
};

const dashboard: DashboardSummary = {
  totalProjects: 5,
  projectsInProgress: 3,
  totalElevators: 3,
  activeElevators: 2,
  activeAmcElevators: 1,
  openServiceCalls: 3,
  amcServiceCalls: 1,
  nonAmcServiceCalls: 2,
  serviceCallsInProgress: 0,
  lowStockItems: 2,
  unpaidInvoices: 3,
  upcomingAmcServices: 2,
  recentServiceCalls: [serviceCall],
  nonAmcServiceCallsList: [serviceCall],
  amcCustomerComplaints: [portalComplaint],
};

const authResponse: AuthResponse = {
  accessToken: 'test-token',
  tokenType: 'Bearer',
  expiresIn: 3600,
  user: { id: 1, email: 'admin@example.com', fullName: 'Test Admin', role: 'ADMIN' },
};

const activityLogs = [
  {
    id: 1,
    userId: 1,
    userEmail: 'admin@example.com',
    userFullName: 'Test Admin',
    action: 'LOGIN',
    resource: '/api/auth/login',
    statusCode: 200,
    occurredAt: '2025-11-15T10:00:00Z',
  },
];

export function createApiMock(): Pick<ApiService, keyof ApiService> {
  return {
    login: () => of(authResponse),
    getActivityLogs: () => of(activityLogs),
    getDashboard: () => of(dashboard),
    getCustomers: () => of(customers),
    getCustomerComplaints: () => of(customerComplaints),
    assignCustomerComplaintTechnician: () => of(undefined),
    getCustomerPortalProfile: () => of(customers[0]),
    getCustomerPortalProjects: () => of(projects.filter((project) => project.customerId === 1)),
    getCustomerPortalElevators: () => of(elevators),
    getCustomerPortalAmcContracts: () => of(portalContracts),
    getCustomerPortalBalance: () => of(customerBalance),
    getCustomerPortalComplaints: () => of([portalComplaint]),
    createCustomerPortalComplaint: (
      request: CreateCustomerPortalComplaintRequest,
      media: { photos?: string[]; voiceNotes?: string[] } = {},
    ) =>
      of({
        ...portalComplaint,
        ...request,
        ...media,
        id: 2,
        complaintNumber: 'CMP-002',
      }),
    createCustomer: (customer) => of({ ...customer, id: 6 }),
    getProjects: () => of(projects),
    createProject: (project) => of({ ...project, id: 6 }),
    updateProjectStatus: () => of(undefined),
    getElevators: () => of(elevators),
    getActiveAmcElevators: () =>
      of(elevators.filter((elevator) =>
        portalContracts.some(
          (contract) => contract.elevatorId === elevator.id && contract.status.toUpperCase() === 'ACTIVE',
        ),
      )),
    getAmcContracts: () => of(portalContracts),
    getAmcBilling: (id) => of(amcBilling(id)),
    updateAmcBilling: (id, billing: UpdateAmcBillingRequest) => {
      const current = amcBilling(id);
      const contract = { ...current.contract, ...billing };
      return of({
        ...current,
        contract,
        invoice: current.invoice ? { ...current.invoice, amount: billing.amount } : null,
      });
    },
    getAmcServiceVisits: () => of([amcVisit]),
    scheduleAmcServiceVisit: (request) => of({ ...amcVisit, ...request, id: 2 }),
    updateAmcServiceVisit: (id, request) => of({ ...amcVisit, ...request, id }),
    submitAmcServiceNote: (id, note) =>
      of({ ...amcVisit, id, technicianNote: note, status: 'REVIEW_PENDING' as const }),
    completeAmcServiceVisit: (id) => of({ ...amcVisit, id, status: 'COMPLETED' as const }),
    completeElevatorInstallation: (id, dates) => {
      const elevator = elevators.find((item) => item.id === id) ?? elevators[0];
      return of({ ...elevator, ...dates, installationStatus: 'COMPLETED' as const });
    },
    createElevator: (elevator) => of({ ...elevator, id: 4 }),
    getTechnicians: () => of(technicians),
    createTechnician: (technician) => of({ ...technician, id: 6 }),
    getContractors: () => of(contractors),
    createContractor: (contractor: CreateContractorRequest) =>
      of({
        id: 2,
        email: contractor.email,
        fullName: contractor.fullName,
        phone: contractor.phone,
        projectIds: contractor.projectIds,
      }),
    updateContractorProjects: (contractorId, projectIds) => {
      const contractor = contractors.find((item) => item.id === contractorId) ?? contractors[0];
      return of({ ...contractor, projectIds });
    },
    getAdminContractorDailyReports: () => of([dailyReport]),
    getContractorProjects: () => of(projects.slice(0, 2)),
    getContractorDailyReports: () => of([dailyReport]),
    addContractorDailyReport: (projectId, report: CreateContractorDailyReportRequest) =>
      of({
        ...dailyReport,
        ...report,
        id: 2,
        projectId,
        contractorName: contractors[0].fullName,
      }),
    getStockItems: () => of(stock),
    createStockItem: (item) => of({ ...item, id: 9 }),
    getQuotations: () => of(quotations),
    createQuotation: (quotation) => of({ ...quotation, id: 6 }),
    updateQuotation: (id, quotation) => of({ ...quotation, id }),
    updateQuotationStatus: (id, status) => {
      const quote = quotations.find((item) => item.id === id);
      return of({ ...(quote ?? quotations[0]), status });
    },
    getInvoices: () => of(invoices),
    createInvoice: (invoice) => of({ ...invoice, id: 6 }),
    getPayments: () => of(payments),
    createPayment: (invoiceId, payment) =>
      of({
        ...payment,
        id: 6,
        paymentNumber: 'PAY-TEST-6',
        invoiceId,
      }),
    getProjectServiceCalls: (projectId) =>
      of(serviceCall.projectId === projectId ? [serviceCall] : []),
    createServiceCall: (request: CreateServiceCallRequest) =>
      of({ ...serviceCall, ...request, id: 2, callNumber: 'SC-2025-00046' }),
    updateServiceCallStatus: (id, update, media = {}) =>
      of({ ...serviceCall, ...update, ...media, id }),
    downloadMedia: (id: number) =>
      of(new Blob(['mock file content'], { type: 'application/octet-stream' })),
  };
}

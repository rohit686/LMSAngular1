import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { createApiMock } from '../test-support/api.mock';
import { Elevators } from './elevators';

describe('Elevators', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Elevators],
      providers: [{ provide: ApiService, useValue: createApiMock() }],
    }).compileComponents();
  });

  it('renders elevators returned by the API', async () => {
    const fixture = TestBed.createComponent(Elevators);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('.elevator-card')).toHaveLength(3);
    expect(fixture.nativeElement.querySelector('.elevators-header h1')?.textContent).toContain(
      'Elevators',
    );
  });

  it('uses the active AMC endpoint without filtering operational or installation status', async () => {
    const getElevators = vi.fn(() => of([]));
    const getActiveAmcElevators = vi.fn(() =>
      of([
        { id: 1, name: 'Covered active', projectId: 1, status: 'ACTIVE' as const, installationStatus: 'COMPLETED' as const },
        { id: 2, name: 'Covered maintenance', projectId: 1, status: 'MAINTENANCE' as const, installationStatus: 'IN_PROGRESS' as const },
      ]),
    );
    TestBed.overrideProvider(ApiService, {
      useValue: { ...createApiMock(), getElevators, getActiveAmcElevators },
    });
    const fixture = TestBed.createComponent(Elevators);
    fixture.componentRef.setInput('amcOnly', true);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(getActiveAmcElevators).toHaveBeenCalledOnce();
    expect(getElevators).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelectorAll('.amc-elevator-card')).toHaveLength(2);
    expect(fixture.nativeElement.textContent).toContain('Covered maintenance');
  });

  it('reports an active AMC list failure instead of showing the unfiltered elevator list', async () => {
    const getElevators = vi.fn(() => of([]));
    TestBed.overrideProvider(ApiService, {
      useValue: {
        ...createApiMock(),
        getElevators,
        getActiveAmcElevators: () => throwError(() => new Error('Unable to load AMC elevators')),
      },
    });
    const fixture = TestBed.createComponent(Elevators);
    fixture.componentRef.setInput('amcOnly', true);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(getElevators).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      'Unable to load AMC elevators',
    );
  });

  it('adds an elevator from the add form', async () => {
    let submittedStatus: string | undefined;
    const api = {
      ...createApiMock(),
      createElevator: (elevator: Parameters<ApiService['createElevator']>[0]) => {
        submittedStatus = elevator.status;
        return of({ ...elevator, id: 4 });
      },
    };
    TestBed.overrideProvider(ApiService, { useValue: api });
    const fixture = TestBed.createComponent(Elevators);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.add-elevator-button').click();
    fixture.detectChanges();

    const name = fixture.nativeElement.querySelector('input[name="name"]') as HTMLInputElement;
    const type = fixture.nativeElement.querySelector('input[name="type"]') as HTMLInputElement;
    const capacity = fixture.nativeElement.querySelector(
      'input[name="capacity"]',
    ) as HTMLInputElement;
    const date = fixture.nativeElement.querySelector(
      'input[name="installationDate"]',
    ) as HTMLInputElement;
    name.value = 'Lift E-04';
    type.value = 'Passenger Elevator';
    capacity.value = '8';
    date.value = '2025-04-08';
    const project = fixture.nativeElement.querySelector(
      'select[name="projectId"]',
    ) as HTMLSelectElement;
    project.value = '1';
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.elevator-card')).toHaveLength(4);
    expect(fixture.nativeElement.textContent).toContain('Lift E-04');
    expect(submittedStatus).toBe('IN_PROGRESS');
  });

  it('lets admins complete one elevator installation and activate its AMC', async () => {
    let completedId: number | undefined;
    let submittedDates: Parameters<ApiService['completeElevatorInstallation']>[1] | undefined;
    const api = {
      ...createApiMock(),
      completeElevatorInstallation: (
        id: number,
        dates: Parameters<ApiService['completeElevatorInstallation']>[1],
      ) => {
        completedId = id;
        submittedDates = dates;
        return of({
          id,
          name: 'Lift E-01',
          projectId: 1,
          type: 'Passenger Elevator',
          capacity: 8,
          status: 'IN_PROGRESS' as const,
          installationDate: '2025-04-05',
          installationStatus: 'COMPLETED' as const,
        });
      },
    };
    TestBed.overrideProvider(ApiService, { useValue: api });
    const auth = TestBed.inject(AuthService);
    auth.setSession(
      'admin-token',
      { id: 1, email: 'admin@example.com', fullName: 'Admin', role: 'ADMIN' },
      3600,
      'Bearer',
    );
    const fixture = TestBed.createComponent(Elevators);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.installation-action').click();
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('input[name="amcStartDate"]') as HTMLInputElement).value =
      '2026-12-01';
    (fixture.nativeElement.querySelector('input[name="amcEndDate"]') as HTMLInputElement).value =
      '2027-12-01';
    fixture.nativeElement
      .querySelector('.add-dialog form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(completedId).toBe(1);
    expect(submittedDates).toEqual({ amcStartDate: '2026-12-01', amcEndDate: '2027-12-01' });
    expect(fixture.nativeElement.querySelector('.elevator-card')?.textContent).toContain(
      'Installation status: Completed',
    );
    expect(fixture.nativeElement.querySelector('.elevator-card')?.textContent).toContain(
      'AMC: Active',
    );
    expect(fixture.nativeElement.querySelector('.elevator-status')?.textContent.trim()).toBe(
      'In Progress',
    );
    expect(fixture.nativeElement.textContent).toContain(
      'Installation completed; elevator added to AMC',
    );
  });

  it('does not complete installation when the AMC end date is before its start date', async () => {
    let completeCalled = false;
    const api = {
      ...createApiMock(),
      completeElevatorInstallation: () => {
        completeCalled = true;
        return of({
          id: 1,
          name: 'Lift E-01',
          projectId: 1,
          status: 'IN_PROGRESS' as const,
          installationStatus: 'COMPLETED' as const,
        });
      },
    };
    TestBed.overrideProvider(ApiService, { useValue: api });
    const auth = TestBed.inject(AuthService);
    auth.setSession(
      'admin-token',
      { id: 1, email: 'admin@example.com', fullName: 'Admin', role: 'ADMIN' },
      3600,
      'Bearer',
    );
    const fixture = TestBed.createComponent(Elevators);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.installation-action').click();
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('input[name="amcStartDate"]') as HTMLInputElement).value =
      '2027-01-02';
    (fixture.nativeElement.querySelector('input[name="amcEndDate"]') as HTMLInputElement).value =
      '2027-01-01';
    fixture.nativeElement
      .querySelector('.add-dialog form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(completeCalled).toBe(false);
    expect(fixture.nativeElement.textContent).toContain(
      'Enter valid AMC dates; the end date cannot be before the start date.',
    );
  });

  it('opens AMC details with invoice balance and payment history from the AMC elevator list', async () => {
    const api = {
      ...createApiMock(),
      getActiveAmcElevators: () =>
        of([
          {
            id: 1,
            name: 'Lift E-01',
            projectId: 1,
            type: 'Passenger Elevator',
            capacity: 8,
            status: 'ACTIVE' as const,
            installationStatus: 'COMPLETED' as const,
          },
        ]),
      getAmcContracts: () =>
        of([
          {
            id: 1,
            contractNumber: 'AMC-001',
            customerId: 1,
            projectId: 1,
            elevatorId: 1,
            startDate: '2026-01-01',
            endDate: '2027-01-01',
            amount: 1000,
            status: 'ACTIVE' as const,
          },
        ]),
      getAmcBilling: () =>
        of({
          contract: {
            id: 1,
            contractNumber: 'AMC-001',
            customerId: 1,
            projectId: 1,
            elevatorId: 1,
            startDate: '2026-01-01',
            endDate: '2027-01-01',
            amount: 1000,
            status: 'ACTIVE' as const,
          },
          invoice: {
            id: 10,
            invoiceNumber: 'INV-AMC-001',
            customerId: 1,
            projectId: 1,
            elevatorId: 1,
            amcContractId: 1,
            status: 'PARTIAL' as const,
            amount: 1000,
            paidAmount: 250,
          },
          payments: [
            {
              id: 20,
              paymentNumber: 'PAY-001',
              invoiceId: 10,
              amount: 250,
              method: 'Bank Transfer',
              paidDate: '2026-02-01',
            },
          ],
        }),
    };
    TestBed.overrideProvider(ApiService, { useValue: api });
    const auth = TestBed.inject(AuthService);
    auth.setSession(
      'admin-token',
      { id: 1, email: 'admin@example.com', fullName: 'Admin', role: 'ADMIN' },
      3600,
      'Bearer',
    );
    const fixture = TestBed.createComponent(Elevators);
    fixture.componentRef.setInput('amcOnly', true);
    await fixture.whenStable();
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.amc-elevator-card').click();
    await fixture.whenStable();
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('.amc-dialog') as HTMLElement;
    expect(dialog.textContent).toContain('Lift E-01');
    expect(dialog.textContent).toContain('AMC-001');
    expect(dialog.textContent).toContain('Noida Sector 62');
    expect(dialog.textContent).toContain('8 persons');
    expect(dialog.textContent).toContain('Operational');
    expect(dialog.textContent).toContain('1,000.00');
    expect(dialog.textContent).toContain('250.00');
    expect(dialog.textContent).toContain('750.00');
    expect(dialog.textContent).toContain('Bank Transfer');
  });

  it('updates AMC dates and amount through the linked invoice billing endpoint', async () => {
    let updatedRequest: Parameters<ApiService['updateAmcBilling']>[1] | undefined;
    const contract = {
      id: 1,
      contractNumber: 'AMC-001',
      customerId: 1,
      projectId: 1,
      elevatorId: 1,
      startDate: '2026-01-01',
      endDate: '2027-01-01',
      amount: 1000,
      status: 'ACTIVE' as const,
    };
    const api = {
      ...createApiMock(),
      getActiveAmcElevators: () =>
        of([
          {
            id: 1,
            name: 'Lift E-01',
            projectId: 1,
            status: 'ACTIVE' as const,
            installationStatus: 'COMPLETED' as const,
          },
        ]),
      getAmcContracts: () => of([contract]),
      getAmcBilling: () =>
        of({
          contract,
          invoice: {
            id: 10,
            invoiceNumber: 'INV-AMC-001',
            customerId: 1,
            amcContractId: 1,
            status: 'DUE' as const,
            amount: 1000,
            paidAmount: 0,
          },
          payments: [],
        }),
      updateAmcBilling: (id: number, billing: Parameters<ApiService['updateAmcBilling']>[1]) => {
        expect(id).toBe(1);
        updatedRequest = billing;
        return of({
          contract: {
            ...contract,
            startDate: billing.startDate,
            endDate: billing.endDate,
            amount: billing.amount,
          },
          invoice: {
            id: 10,
            invoiceNumber: 'INV-AMC-001',
            customerId: 1,
            amcContractId: 1,
            status: 'DUE' as const,
            amount: billing.amount,
            paidAmount: 0,
          },
          payments: [],
        });
      },
    };
    TestBed.overrideProvider(ApiService, { useValue: api });
    const auth = TestBed.inject(AuthService);
    auth.setSession(
      'admin-token',
      { id: 1, email: 'admin@example.com', fullName: 'Admin', role: 'ADMIN' },
      3600,
      'Bearer',
    );
    const fixture = TestBed.createComponent(Elevators);
    fixture.componentRef.setInput('amcOnly', true);
    await fixture.whenStable();
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.amc-elevator-card').click();
    await fixture.whenStable();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('input[name="startDate"]') as HTMLInputElement).value =
      '2026-02-01';
    (fixture.nativeElement.querySelector('input[name="endDate"]') as HTMLInputElement).value =
      '2027-02-01';
    (fixture.nativeElement.querySelector('input[name="amount"]') as HTMLInputElement).value =
      '1500';
    fixture.nativeElement
      .querySelector('.amc-dialog form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(updatedRequest).toEqual({
      startDate: '2026-02-01',
      endDate: '2027-02-01',
      amount: 1500,
    });
    expect(fixture.nativeElement.textContent).toContain('AMC billing and invoice updated');
  });
});

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { createApiMock } from '../test-support/api.mock';
import { Projects } from './projects';

describe('Projects', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Projects],
      providers: [{ provide: ApiService, useValue: createApiMock() }],
    }).compileComponents();
  });

  it('filters the project list by status', async () => {
    const fixture = TestBed.createComponent(Projects);
    await fixture.whenStable();
    const completed = [...fixture.nativeElement.querySelectorAll('button')].find(
      (button) => button.textContent.trim() === 'Completed',
    ) as HTMLButtonElement;

    completed.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.project-card')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('.project-details h2')?.textContent).toContain(
      'Green Heights',
    );
  });

  it('lets admins update project status without AMC dates', async () => {
    let updateRequest: Parameters<ApiService['updateProjectStatus']>[1] | undefined;
    const api = {
      ...createApiMock(),
      updateProjectStatus: (
        _id: number,
        update: Parameters<ApiService['updateProjectStatus']>[1],
      ) => {
        updateRequest = update;
        return of(undefined);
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
    const fixture = TestBed.createComponent(Projects);
    await fixture.whenStable();
    fixture.nativeElement
      .querySelector('[role="button"][aria-label="View project details for ABC Tower"]')
      .click();
    fixture.detectChanges();

    const status = fixture.nativeElement.querySelector(
      'select[name="status"]',
    ) as HTMLSelectElement;
    status.value = 'COMPLETED';
    status.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(updateRequest).toEqual({ status: 'COMPLETED' });
    expect(fixture.nativeElement.querySelector('input[name="amcStartDate"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('input[name="amcEndDate"]')).toBeNull();
    expect(
      fixture.nativeElement.querySelector(
        '[role="button"][aria-label="View project details for ABC Tower"] .status-badge',
      )?.textContent,
    ).toContain('Completed');
    expect(fixture.nativeElement.textContent).toContain('Project marked completed');
  });

  it('does not expose project status controls to non-admins', async () => {
    const fixture = TestBed.createComponent(Projects);
    await fixture.whenStable();
    fixture.nativeElement
      .querySelector('[role="button"][aria-label="View project details for ABC Tower"]')
      .click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('select[name="status"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Only admins can update project status.');
  });

  it('adds a project from the add form', async () => {
    let submittedStatus: string | undefined;
    const api = {
      ...createApiMock(),
      createProject: (project: Parameters<ApiService['createProject']>[0]) => {
        submittedStatus = project.status;
        return of({ ...project, id: 6 });
      },
    };
    TestBed.overrideProvider(ApiService, { useValue: api });
    const fixture = TestBed.createComponent(Projects);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.add-button').click();
    fixture.detectChanges();

    const name = fixture.nativeElement.querySelector('input[name="name"]') as HTMLInputElement;
    const location = fixture.nativeElement.querySelector(
      'input[name="location"]',
    ) as HTMLInputElement;
    name.value = 'Cedar Court';
    location.value = 'Noida Sector 15';
    const customer = fixture.nativeElement.querySelector(
      'select[name="customerId"]',
    ) as HTMLSelectElement;
    customer.value = '1';
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.project-card')).toHaveLength(6);
    expect(fixture.nativeElement.textContent).toContain('Cedar Court');
    expect(submittedStatus).toBe('IN_PROGRESS');
  });

  it('creates a new customer and elevator with the project from the same form', async () => {
    let savedCustomer: Parameters<ApiService['createCustomer']>[0] | undefined;
    let savedProject: Parameters<ApiService['createProject']>[0] | undefined;
    let savedElevator: Parameters<ApiService['createElevator']>[0] | undefined;
    const api = {
      ...createApiMock(),
      createCustomer: (customer: Parameters<ApiService['createCustomer']>[0]) => {
        savedCustomer = customer;
        return of({ ...customer, id: 20 });
      },
      createProject: (project: Parameters<ApiService['createProject']>[0]) => {
        savedProject = project;
        return of({ ...project, id: 21 });
      },
      createElevator: (elevator: Parameters<ApiService['createElevator']>[0]) => {
        savedElevator = elevator;
        return of({ ...elevator, id: 22 });
      },
    };
    TestBed.overrideProvider(ApiService, { useValue: api });
    const fixture = TestBed.createComponent(Projects);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.add-button').click();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.inline-option').click();
    fixture.detectChanges();

    const setValue = (selector: string, value: string): void => {
      (fixture.nativeElement.querySelector(selector) as HTMLInputElement).value = value;
    };
    setValue('input[name="name"]', 'Cedar Court');
    setValue('input[name="location"]', 'Noida Sector 15');
    setValue('input[name="newCustomerName"]', 'Cedar Homes');
    setValue('input[name="newCustomerCompany"]', 'Cedar Group');
    setValue('input[name="newCustomerEmail"]', 'hello@cedar.example');
    setValue('input[name="newCustomerAddress"]', 'Noida Sector 15');
    setValue('input[name="newCustomerPhone"]', '9876543210');

    const includeElevator = fixture.nativeElement.querySelector(
      'input[name="includeElevator"]',
    ) as HTMLInputElement;
    includeElevator.checked = true;
    includeElevator.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    setValue('input[name="elevatorName"]', 'Lift C-01');
    setValue('input[name="elevatorType"]', 'Passenger');
    setValue('input[name="elevatorCapacity"]', '8');
    setValue('input[name="installationDate"]', '2026-12-01');

    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(savedCustomer).toEqual({
      name: 'Cedar Homes',
      company: 'Cedar Group',
      email: 'hello@cedar.example',
      address: 'Noida Sector 15',
      phone: '9876543210',
    });
    expect(savedProject).toMatchObject({ name: 'Cedar Court', customerId: 20 });
    expect(savedElevator).toMatchObject({
      name: 'Lift C-01',
      projectId: 21,
      capacity: 8,
      installationDate: '2026-12-01',
    });
    expect(fixture.nativeElement.textContent).toContain('Project and elevator added');
    expect(fixture.nativeElement.querySelector('.project-details small')?.textContent).toContain(
      '1 Elevators',
    );
  });

  it('offers inline customer details when no customers exist', async () => {
    TestBed.overrideProvider(ApiService, {
      useValue: { ...createApiMock(), getCustomers: () => of([]) },
    });
    const fixture = TestBed.createComponent(Projects);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.add-button').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('input[name="newCustomerName"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('select[name="customerId"]')).toBeNull();
    expect(
      (fixture.nativeElement.querySelector('.save-button') as HTMLButtonElement).disabled,
    ).toBe(false);
  });
});

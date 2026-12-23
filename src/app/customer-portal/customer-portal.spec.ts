import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ApiService } from '../api.service';
import { App } from '../app';
import { createApiMock } from '../test-support/api.mock';

describe('Customer portal access', () => {
  let api: ReturnType<typeof createApiMock>;

  beforeEach(async () => {
    localStorage.clear();
    api = createApiMock();
    api.login = () =>
      of({
        accessToken: 'customer-token',
        tokenType: 'Bearer',
        expiresIn: 3600,
        user: {
          id: 8,
          email: 'customer@example.com',
          fullName: 'Customer One',
          role: 'CUSTOMER',
        },
      });
    api.getCustomers = () => {
      throw new Error('The customer portal must not request the staff customer list.');
    };
    api.getProjects = () => {
      throw new Error('The customer portal must use the scoped projects endpoint.');
    };
    api.getElevators = () => {
      throw new Error('The customer portal must use the scoped elevators endpoint.');
    };
    api.getInvoices = () => {
      throw new Error('The customer portal must use the scoped balance endpoint.');
    };
    api.getProjectServiceCalls = () => {
      throw new Error('The customer portal must use the scoped complaints endpoint.');
    };
    api.createServiceCall = () => {
      throw new Error('The customer portal must use the scoped complaint endpoint.');
    };
    api.getCustomerPortalProfile = () =>
      of({
        id: 1,
        name: 'Customer One',
        email: 'customer@example.com',
      });

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: ApiService, useValue: api }],
    }).compileComponents();
  });

  it('routes customer sign-in to the customer dashboard and its own sections', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLInputElement>('#login-email')!.value = 'customer@example.com';
    element.querySelector<HTMLInputElement>('#login-email')!.dispatchEvent(
      new Event('input', { bubbles: true }),
    );
    element.querySelector<HTMLInputElement>('#login-password')!.value = 'secret';
    element.querySelector<HTMLInputElement>('#login-password')!.dispatchEvent(
      new Event('input', { bubbles: true }),
    );
    element.querySelector<HTMLFormElement>('.login-form')!.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.querySelector('app-customer-portal')).toBeTruthy();
    expect(element.querySelector('.customer-welcome')?.textContent).toContain('Customer One');
    expect(element.querySelector('.global-bottom-nav')).toBeFalsy();
    expect(element.querySelector('.customer-bottom-nav')).toBeTruthy();

    element.querySelector<HTMLButtonElement>('.customer-bottom-nav button:nth-child(4)')!.click();
    fixture.detectChanges();
    expect(element.textContent).toContain('Remaining Balance');
    expect(element.textContent).toContain('My AMC Contracts');
    expect(element.textContent).toContain('ABC Tower');
    expect(element.textContent).toContain('XYZ Hospital');

    const createComplaint = vi.spyOn(api, 'createCustomerPortalComplaint');
    element.querySelector<HTMLButtonElement>('.customer-bottom-nav button:nth-child(2)')!.click();
    fixture.detectChanges();
    const elevator = element.querySelector('select[name="elevatorId"]') as HTMLSelectElement;
    elevator.value = '1';
    elevator.dispatchEvent(new Event('change', { bubbles: true }));
    element.querySelector<HTMLInputElement>('input[name="title"]')!.value = 'Door is sticking';
    element.querySelector<HTMLTextAreaElement>('textarea[name="issue"]')!.value =
      'The door stops before closing.';

    const photoInput = element.querySelector('.photo-input') as HTMLInputElement;
    Object.defineProperty(photoInput, 'files', {
      value: [new File(['photo'], 'lift.png', { type: 'image/png' })],
    });
    photoInput.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(element.querySelector('.photo-list img')).toBeTruthy());

    element.querySelector<HTMLFormElement>('.complaint-form')!.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(createComplaint).toHaveBeenCalledWith(
      expect.objectContaining({ description: 'The door stops before closing.' }),
      expect.objectContaining({
        photos: [expect.stringMatching(/^data:image\/png;base64,/)],
      }),
    );
  });
});

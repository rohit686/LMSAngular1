import { TestBed } from '@angular/core/testing';
import { ApiService } from '../api.service';
import { createApiMock } from '../test-support/api.mock';
import { Operations } from './operations';

describe('Operations', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Operations],
      providers: [{ provide: ApiService, useValue: createApiMock() }],
    }).compileComponents();
  });

  it('renders searchable inventory and adds a stock item', async () => {
    const fixture = TestBed.createComponent(Operations);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('.stock-row')).toHaveLength(8);
    fixture.nativeElement.querySelector('.floating-add').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Add Stock');

    const name = fixture.nativeElement.querySelector('input[name="itemName"]') as HTMLInputElement;
    const quantity = fixture.nativeElement.querySelector(
      'input[name="quantity"]',
    ) as HTMLInputElement;
    name.value = 'Brake Coil';
    quantity.value = '4';
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Brake Coil');
    expect(fixture.nativeElement.textContent).toContain('Low Stock');
  });

  it('filters quotations and opens quotation details', async () => {
    const fixture = TestBed.createComponent(Operations);
    fixture.componentRef.setInput('initialPage', 'quotations');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.record-row')).toHaveLength(5);

    fixture.nativeElement.querySelectorAll('.filter-tabs button')[2].click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.record-row')).toHaveLength(2);

    fixture.nativeElement.querySelector('.record-row').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Quotation Details');
  });

  it('opens invoice details and records payment', async () => {
    const fixture = TestBed.createComponent(Operations);
    fixture.componentRef.setInput('initialPage', 'invoices');
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.nativeElement.querySelectorAll('.record-row')[1].click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Invoice Details');

    fixture.nativeElement.querySelector('.detail-actions .primary-button').click();
    fixture.detectChanges();
    const amount = fixture.nativeElement.querySelector(
      '.record-dialog input[name="amount"]',
    ) as HTMLInputElement;
    amount.value = '75000';
    const date = fixture.nativeElement.querySelector(
      '.record-dialog input[name="date"]',
    ) as HTMLInputElement;
    date.value = '2025-05-30';
    fixture.nativeElement
      .querySelector('.record-dialog form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Paid');
  });

  it('creates an invoice from an accepted quotation', async () => {
    const fixture = TestBed.createComponent(Operations);
    fixture.componentRef.setInput('initialPage', 'invoices');
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.floating-add').click();
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector('.record-dialog form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Invoice Details');
    expect(fixture.nativeElement.textContent).toContain('INV-');
  });

  it('edits a quotation from its details screen', async () => {
    const fixture = TestBed.createComponent(Operations);
    fixture.componentRef.setInput('initialPage', 'quotations');
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.record-row').click();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.detail-actions .secondary-button').click();
    fixture.detectChanges();

    const customer = fixture.nativeElement.querySelector(
      '.record-dialog input[name="customer"]',
    ) as HTMLInputElement;
    customer.value = 'Updated Customer';
    fixture.nativeElement
      .querySelector('.record-dialog form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.detail-card')?.textContent).toContain(
      'Updated Customer',
    );
  });

  it('filters payments and allows searching customers', async () => {
    const paymentsFixture = TestBed.createComponent(Operations);
    paymentsFixture.componentRef.setInput('initialPage', 'payments');
    await paymentsFixture.whenStable();
    paymentsFixture.detectChanges();
    paymentsFixture.nativeElement.querySelectorAll('.filter-tabs button')[2].click();
    paymentsFixture.detectChanges();
    expect(paymentsFixture.nativeElement.querySelectorAll('.record-row')).toHaveLength(2);

    const customersFixture = TestBed.createComponent(Operations);
    customersFixture.componentRef.setInput('initialPage', 'customers');
    await customersFixture.whenStable();
    customersFixture.detectChanges();
    const search = customersFixture.nativeElement.querySelector(
      'input[type="search"]',
    ) as HTMLInputElement;
    search.value = 'ABC';
    search.dispatchEvent(new Event('input'));
    customersFixture.detectChanges();

    expect(customersFixture.nativeElement.querySelectorAll('.customer-row')).toHaveLength(1);
  });
});

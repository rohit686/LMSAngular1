import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input, OnInit, output, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from '../api.service';
import type {
  Customer as ApiCustomer,
  Invoice as ApiInvoice,
  Payment as ApiPayment,
  Quotation as ApiQuotation,
  StockItem as ApiStockItem,
} from '../api.models';

export type OperationsPage =
  | 'stock'
  | 'add-stock'
  | 'quotations'
  | 'quotation-detail'
  | 'invoices'
  | 'invoice-detail'
  | 'payments'
  | 'customers';

type QuoteStatus = 'Sent' | 'Accepted' | 'Rejected';
type InvoiceStatus = 'Paid' | 'Partial' | 'Due';
type PaymentStatus = 'Received' | 'Pending';

interface StockItem extends ApiStockItem {
  level: 'In Stock' | 'Low Stock';
}

interface Quote extends ApiQuotation {
  number: string;
  customer: string;
  location: string;
  elevators: string;
  amount: number;
  date: string;
  items: { name: string; quantity: number; amount: number }[];
}

interface Invoice extends ApiInvoice {
  number: string;
  customer: string;
  location: string;
  date: string;
  dueDate: string;
  paid: number;
  items: { name: string; quantity: number; amount: number }[];
}

interface Payment extends ApiPayment {
  number: string;
  customer: string;
  invoice: string;
  date: string;
  status: PaymentStatus;
}

interface Customer extends ApiCustomer {
  location: string;
  kind: 'person' | 'business';
}

@Component({
  selector: 'app-operations',
  templateUrl: './operations.html',
  styleUrl: './operations.css',
})
export class Operations implements OnInit {
  private readonly api = inject(ApiService);
  readonly initialPage = input<OperationsPage>('stock');
  readonly home = output<void>();
  protected readonly page = signal<OperationsPage>('stock');
  protected readonly searchTerm = signal('');
  protected readonly selectedFilter = signal('All');
  protected readonly selectedQuote = signal<Quote | null>(null);
  protected readonly editingQuote = signal<string | null>(null);
  protected readonly selectedInvoice = signal<Invoice | null>(null);
  protected readonly formOpen = signal(false);
  protected readonly paymentFormOpen = signal(false);
  protected readonly toast = signal('');
  protected readonly error = signal('');
  protected readonly stockItems = signal<StockItem[]>([]);
  protected readonly quotes = signal<Quote[]>([]);
  protected readonly invoices = signal<Invoice[]>([]);
  protected readonly payments = signal<Payment[]>([]);
  protected readonly customers = signal<Customer[]>([]);
  protected readonly acceptedQuotes = computed(() =>
    this.quotes().filter((quote) => quote.status === 'Accepted'),
  );

  constructor() {
    effect(() => {
      this.page.set(this.initialPage());
      this.searchTerm.set('');
      this.selectedFilter.set('All');
    });
  }

  protected readonly filters = computed(() => {
    switch (this.page()) {
      case 'quotations':
        return ['All', 'Sent', 'Accepted', 'Rejected'];
      case 'invoices':
        return ['All', 'Paid', 'Partial', 'Due'];
      case 'payments':
        return ['All', 'Received', 'Pending'];
      default:
        return [];
    }
  });

  protected readonly visibleStock = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    return this.stockItems().filter((item) =>
      `${item.name} ${item.category ?? ''} ${item.level}`.toLowerCase().includes(query),
    );
  });

  protected readonly visibleQuotes = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const filter = this.selectedFilter();
    return this.quotes().filter((quote) => {
      const matchesFilter = filter === 'All' || quote.status === filter;
      const matchesQuery = `${quote.number} ${quote.customer} ${quote.location} ${quote.status}`
        .toLowerCase()
        .includes(query);
      return matchesFilter && matchesQuery;
    });
  });

  protected readonly visibleInvoices = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const filter = this.selectedFilter();
    return this.invoices().filter((invoice) => {
      const matchesFilter = filter === 'All' || invoice.status === filter;
      const matchesQuery =
        `${invoice.number} ${invoice.customer} ${invoice.location} ${invoice.status}`
          .toLowerCase()
          .includes(query);
      return matchesFilter && matchesQuery;
    });
  });

  protected readonly visiblePayments = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const filter = this.selectedFilter();
    return this.payments().filter((payment) => {
      const matchesFilter = filter === 'All' || payment.status === filter;
      const matchesQuery =
        `${payment.number} ${payment.customer} ${payment.invoice} ${payment.status}`
          .toLowerCase()
          .includes(query);
      return matchesFilter && matchesQuery;
    });
  });

  protected readonly visibleCustomers = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    return this.customers().filter((customer) =>
      `${customer.name} ${customer.location} ${customer.phone ?? ''}`.toLowerCase().includes(query),
    );
  });

  ngOnInit(): void {
    this.loadRecords();
  }

  private loadRecords(): void {
    forkJoin({
      stock: this.api.getStockItems(),
      quotations: this.api.getQuotations(),
      invoices: this.api.getInvoices(),
      payments: this.api.getPayments(),
      customers: this.api.getCustomers(),
    }).subscribe({
      next: ({ stock, quotations, invoices, payments, customers }) => {
        this.customers.set(customers.map((customer) => this.mapCustomer(customer)));
        this.stockItems.set(stock.map((item) => this.mapStock(item)));
        this.quotes.set(quotations.map((quote) => this.mapQuote(quote)));
        this.invoices.set(invoices.map((invoice) => this.mapInvoice(invoice)));
        this.payments.set(payments.map((payment) => this.mapPayment(payment, invoices)));
        this.error.set('');
      },
      error: (error: unknown) => this.error.set(this.errorMessage(error)),
    });
  }

  private mapStock(item: ApiStockItem): StockItem {
    return {
      ...item,
      level: item.quantity <= item.reorderLevel ? 'Low Stock' : 'In Stock',
    };
  }

  private mapQuote(quote: ApiQuotation): Quote {
    return {
      ...quote,
      number: quote.quoteNumber,
      customer: quote.customerName ?? this.customerName(quote.customerId),
      location: quote.site ?? '',
      elevators: '',
      amount: quote.totalAmount,
      date: this.formatDate(quote.quotationDate),
      items: quote.itemsSummary
        ? [{ name: quote.itemsSummary, quantity: 1, amount: quote.totalAmount }]
        : [],
    };
  }

  private mapInvoice(invoice: ApiInvoice): Invoice {
    return {
      ...invoice,
      number: invoice.invoiceNumber,
      customer: invoice.customerName ?? this.customerName(invoice.customerId),
      location: invoice.site ?? '',
      date: this.formatDate(invoice.invoiceDate),
      dueDate: this.formatDate(invoice.dueDate),
      paid: invoice.paidAmount,
      items: invoice.itemsSummary
        ? [{ name: invoice.itemsSummary, quantity: 1, amount: invoice.amount }]
        : [],
    };
  }

  private mapPayment(payment: ApiPayment, invoices: ApiInvoice[]): Payment {
    const invoice = invoices.find((item) => item.id === payment.invoiceId);
    return {
      ...payment,
      number: payment.paymentNumber,
      customer: payment.customerName ?? this.customerName(payment.customerId),
      invoice: invoice?.invoiceNumber ?? String(payment.invoiceId),
      date: this.formatDate(payment.paidDate),
      status: payment.status === 'Pending' ? 'Pending' : 'Received',
    };
  }

  private mapCustomer(customer: ApiCustomer): Customer {
    return {
      ...customer,
      location: customer.address ?? '',
      kind: customer.company ? 'business' : 'person',
    };
  }

  protected openPage(page: OperationsPage): void {
    this.page.set(page);
    this.searchTerm.set('');
    this.selectedFilter.set('All');
  }

  protected onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected setFilter(filter: string): void {
    this.selectedFilter.set(filter);
  }

  protected openQuote(quote: Quote): void {
    this.selectedQuote.set(quote);
    this.openPage('quotation-detail');
  }

  protected openInvoice(invoice: Invoice): void {
    this.selectedInvoice.set(invoice);
    this.openPage('invoice-detail');
  }

  protected editQuote(): void {
    const quote = this.selectedQuote();
    if (quote) {
      this.editingQuote.set(quote.number);
      this.formOpen.set(true);
    }
  }

  protected saveStock(
    event: Event,
    name: string,
    category: string,
    quantity: string,
    unit: string,
    purchaseDate: string,
    supplier: string,
    billNumber: string,
    remarks: string,
  ): void {
    event.preventDefault();
    const itemName = name.trim();
    const itemQuantity = Number(quantity);
    if (!itemName || !Number.isInteger(itemQuantity) || itemQuantity < 1) {
      this.error.set('Enter a valid item name and quantity.');
      return;
    }

    this.api
      .createStockItem({
        name: itemName,
        category: category.trim(),
        quantity: itemQuantity,
        unit: unit.trim(),
        reorderLevel: 0,
        purchaseDate: purchaseDate || undefined,
        supplier: supplier.trim() || undefined,
        billNumber: billNumber.trim() || undefined,
        remarks: remarks.trim() || undefined,
      })
      .subscribe({
        next: (item) => {
          this.stockItems.update((items) => [this.mapStock(item), ...items]);
          this.error.set('');
          this.openPage('stock');
          this.showToast('Stock added successfully');
        },
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
  }

  protected saveQuote(event: Event, customerName: string, amount: string): void {
    event.preventDefault();
    const editNumber = this.editingQuote();
    const current = this.quotes().find((quote) => quote.number === editNumber);
    const customer = this.customers().find(
      (item) =>
        item.name.toLowerCase() === customerName.trim().toLowerCase() ||
        item.company?.toLowerCase() === customerName.trim().toLowerCase(),
    );
    const quoteAmount = Number(amount);
    if ((!customer && !current) || !Number.isFinite(quoteAmount) || quoteAmount <= 0) {
      this.error.set('Select an existing customer and enter a valid amount.');
      return;
    }

    const payload: Omit<ApiQuotation, 'id'> = {
      quoteNumber: current?.quoteNumber ?? `QTN-${Date.now()}`,
      customerId: customer?.id ?? current!.customerId,
      projectId: current?.projectId,
      customerName: customer?.name ?? customerName.trim(),
      site: customer?.location ?? current?.location,
      status: current?.status ?? 'Sent',
      quotationDate: current?.quotationDate ?? this.today(),
      validUntil: current?.validUntil,
      itemsSummary: 'Elevator service',
      totalAmount: quoteAmount,
    };
    const request = current
      ? this.api.updateQuotation(current.id, payload)
      : this.api.createQuotation(payload);
    request.subscribe({
      next: (quotation) => {
        const mapped = this.mapQuote(quotation);
        if (current) {
          this.quotes.update((quotes) =>
            quotes.map((quote) => (quote.id === current.id ? mapped : quote)),
          );
          this.selectedQuote.set(mapped);
          this.editingQuote.set(null);
          this.formOpen.set(false);
          this.error.set('');
          this.showToast('Quotation updated');
        } else {
          this.quotes.update((quotes) => [mapped, ...quotes]);
          this.formOpen.set(false);
          this.error.set('');
          this.showToast('Quotation created');
        }
      },
      error: (error: unknown) => this.error.set(this.errorMessage(error)),
    });
  }

  protected saveCustomer(event: Event, name: string, location: string, phone: string): void {
    event.preventDefault();
    if (!name.trim() || !location.trim() || !phone.trim()) {
      this.error.set('Enter the customer name, location, and phone number.');
      return;
    }

    this.api
      .createCustomer({ name: name.trim(), address: location.trim(), phone: phone.trim() })
      .subscribe({
        next: (customer) => {
          this.customers.update((customers) => [this.mapCustomer(customer), ...customers]);
          this.formOpen.set(false);
          this.error.set('');
          this.showToast('Customer added');
        },
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
  }

  protected createInvoice(event: Event, quoteNumber: string): void {
    event.preventDefault();
    const quote = this.quotes().find(
      (item) => item.number === quoteNumber && item.status === 'Accepted',
    );
    if (!quote) {
      this.error.set('Select an accepted quotation.');
      return;
    }

    this.api
      .createInvoice({
        invoiceNumber: `INV-${Date.now()}`,
        customerId: quote.customerId,
        projectId: quote.projectId,
        customerName: quote.customer,
        site: quote.location,
        status: 'Due',
        invoiceDate: this.today(),
        dueDate: this.daysFromToday(15),
        amount: quote.amount,
        paidAmount: 0,
        itemsSummary: quote.items.map((item) => item.name).join(', '),
      })
      .subscribe({
        next: (invoice) => {
          const mapped = this.mapInvoice(invoice);
          this.invoices.update((invoices) => [mapped, ...invoices]);
          this.selectedInvoice.set(mapped);
          this.formOpen.set(false);
          this.error.set('');
          this.openPage('invoice-detail');
        },
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
  }

  protected sendQuote(): void {
    const quote = this.selectedQuote();
    if (!quote) {
      return;
    }

    this.api.updateQuotationStatus(quote.id, 'Sent').subscribe({
      next: () => {
        this.quotes.update((quotes) =>
          quotes.map((item) => (item.id === quote.id ? { ...item, status: 'Sent' } : item)),
        );
        this.selectedQuote.set({ ...quote, status: 'Sent' });
        this.error.set('');
        this.showToast('Quotation sent');
      },
      error: (error: unknown) => this.error.set(this.errorMessage(error)),
    });
  }

  protected recordPayment(
    event: Event,
    amount: string,
    method: string,
    date: string,
    reference: string,
  ): void {
    event.preventDefault();
    const invoice = this.selectedInvoice();
    const paymentAmount = Number(amount);
    const dueAmount = invoice ? invoice.amount - invoice.paid : 0;
    if (
      !invoice ||
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0 ||
      paymentAmount > dueAmount
    ) {
      this.error.set('Enter a payment amount between 1 and the outstanding balance.');
      return;
    }

    this.api
      .createPayment(invoice.id, {
        amount: paymentAmount,
        method: method.trim(),
        paidDate: date,
        reference: reference.trim(),
      })
      .subscribe({
        next: (payment) => {
          const updatedPaid = invoice.paid + paymentAmount;
          const updatedInvoice: Invoice = {
            ...invoice,
            paid: updatedPaid,
            paidAmount: updatedPaid,
            status: updatedPaid >= invoice.amount ? 'Paid' : 'Partial',
          };
          this.invoices.update((invoices) =>
            invoices.map((item) => (item.id === invoice.id ? updatedInvoice : item)),
          );
          this.selectedInvoice.set(updatedInvoice);
          this.payments.update((payments) => [
            this.mapPayment(
              payment,
              this.invoices().map((item) => ({ ...item, invoiceNumber: item.number })),
            ),
            ...payments,
          ]);
          this.paymentFormOpen.set(false);
          this.error.set('');
          this.showToast('Payment recorded');
        },
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
  }

  protected showToast(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2600);
  }

  protected readonly formatAmount = (amount: number): string =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  private customerName(customerId?: number): string {
    return this.customers().find((customer) => customer.id === customerId)?.name ?? '';
  }

  private formatDate(value?: string): string {
    if (!value) return '';
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : new Intl.DateTimeFormat('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }).format(date);
  }

  private today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private daysFromToday(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  }

  private errorMessage(error: unknown): string {
    return error instanceof HttpErrorResponse && error.status === 0
      ? 'Unable to reach the API. Check that the backend is running.'
      : 'The API could not complete that request. Check your permissions and the entered data.';
  }
}

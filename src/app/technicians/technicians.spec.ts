import { TestBed } from '@angular/core/testing';
import { ApiService } from '../api.service';
import { createApiMock } from '../test-support/api.mock';
import { Technicians } from './technicians';

describe('Technicians', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Technicians],
      providers: [{ provide: ApiService, useValue: createApiMock() }],
    }).compileComponents();
  });

  it('filters the technician list by name', async () => {
    const fixture = TestBed.createComponent(Technicians);
    await fixture.whenStable();
    const search = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;

    search.value = 'Amit';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.technician-card')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('.technician-details h2')?.textContent).toContain(
      'Amit Verma',
    );
  });

  it('adds a technician from the add form', async () => {
    const fixture = TestBed.createComponent(Technicians);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.add-button').click();
    fixture.detectChanges();

    const name = fixture.nativeElement.querySelector('input[name="name"]') as HTMLInputElement;
    const phone = fixture.nativeElement.querySelector('input[name="phone"]') as HTMLInputElement;
    name.value = 'Neha Patel';
    phone.value = '+91 98765 43215';
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.technician-card')).toHaveLength(6);
    expect(fixture.nativeElement.textContent).toContain('Neha Patel');
  });
});

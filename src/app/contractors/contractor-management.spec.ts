import { TestBed } from '@angular/core/testing';
import { ApiService } from '../api.service';
import { createApiMock } from '../test-support/api.mock';
import { ContractorManagement } from './contractor-management';

describe('ContractorManagement', () => {
  it('creates a contractor with selected projects and saves project reassignment', async () => {
    const api = createApiMock();
    const createContractor = vi.spyOn(api, 'createContractor');
    const updateProjects = vi.spyOn(api, 'updateContractorProjects');
    await TestBed.configureTestingModule({
      imports: [ContractorManagement],
      providers: [{ provide: ApiService, useValue: api }],
    }).compileComponents();

    const fixture = TestBed.createComponent(ContractorManagement);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.contractor-form')).toBeNull();
    compiled.querySelector<HTMLButtonElement>('.add-button')!.click();
    fixture.detectChanges();

    const form = compiled.querySelector<HTMLFormElement>('.contractor-form')!;
    const fullName = form.querySelector<HTMLInputElement>('[autocomplete="name"]')!;
    const email = form.querySelector<HTMLInputElement>('[autocomplete="email"]')!;
    const password = form.querySelector<HTMLInputElement>('[autocomplete="new-password"]')!;
    fullName.value = 'New Contractor';
    email.value = 'new.contractor@example.com';
    password.value = 'NewContractorPass123!';
    form.querySelector<HTMLInputElement>('.project-picker input')!.click();
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(createContractor).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'new.contractor@example.com',
        fullName: 'New Contractor',
        projectIds: [1],
      }),
    );
    expect(compiled.textContent).toContain('Contractor account created for New Contractor.');
    expect(compiled.querySelector('.create-dialog')).toBeNull();

    const existingProjects = compiled.querySelectorAll<HTMLInputElement>(
      '.contractor-card .project-picker input',
    );
    existingProjects[0].click();
    existingProjects[2].click();
    compiled.querySelector<HTMLButtonElement>('.contractor-card .secondary-button')!.click();
    await fixture.whenStable();

    expect(updateProjects).toHaveBeenCalledWith(1, [2, 3]);
  });
});

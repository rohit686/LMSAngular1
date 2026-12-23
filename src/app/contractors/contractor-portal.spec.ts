import { TestBed } from '@angular/core/testing';
import { ApiService } from '../api.service';
import { createApiMock } from '../test-support/api.mock';
import { ContractorPortal } from './contractor-portal';

describe('ContractorPortal', () => {
  it('shows assigned projects and daily reports without technician details or follow-ups', async () => {
    const api = createApiMock();
    const addDailyReport = vi.spyOn(api, 'addContractorDailyReport');
    await TestBed.configureTestingModule({
      imports: [ContractorPortal],
      providers: [{ provide: ApiService, useValue: api }],
    }).compileComponents();

    const fixture = TestBed.createComponent(ContractorPortal);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).not.toContain('Associated technicians');
    expect(compiled.textContent).not.toContain('Technician follow-up');

    const reportForm = compiled.querySelector<HTMLFormElement>('.workspace-card form')!;
    const workCompleted = reportForm.querySelector<HTMLTextAreaElement>('textarea')!;
    workCompleted.value = 'Completed the safety inspection.';
    const photoInput = reportForm.querySelector<HTMLInputElement>('.photo-input')!;
    Object.defineProperty(photoInput, 'files', {
      value: [new File(['photo'], 'lift.png', { type: 'image/png' })],
    });
    photoInput.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() =>
      expect(compiled.querySelector('.photo-list img')).toBeTruthy(),
    );
    reportForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(addDailyReport).toHaveBeenCalledWith(
      1,
      expect.objectContaining({
        workCompleted: 'Completed the safety inspection.',
        status: 'IN_PROGRESS',
        photos: [expect.stringMatching(/^data:image\/png;base64,/)],
      }),
    );
    expect(compiled.textContent).toContain('Daily project update saved.');
  });
});

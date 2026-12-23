import { TestBed } from '@angular/core/testing';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { createApiMock } from '../test-support/api.mock';
import type { ServiceCall } from '../api.models';
import { ServiceCallStatusUpdate } from './service-call-status-update';
import { of } from 'rxjs';

describe('ServiceCallStatusUpdate', () => {
  const call: ServiceCall = {
    id: 1,
    callNumber: 'SC-2025-00045',
    projectId: 1,
    elevatorId: 1,
    title: 'Door issue',
    issue: 'Door closing slowly and making noise.',
    priority: 'High',
    status: 'Open',
    partsUsed: [{ itemName: 'Roller Set', quantity: 1, unit: 'Nos' }],
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ServiceCallStatusUpdate],
      providers: [{ provide: ApiService, useValue: createApiMock() }],
    }).compileComponents();
  });

  it('renders the service call and existing used part', async () => {
    const fixture = TestBed.createComponent(ServiceCallStatusUpdate);
    fixture.componentRef.setInput('serviceCall', call);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Update Status');
    expect(fixture.nativeElement.querySelector('.call-number')?.textContent).toContain(
      'SC-2025-00045',
    );
    expect(fixture.nativeElement.querySelector('.parts-list')?.textContent).toContain('Roller Set');
  });

  it('adds a part and saves the selected status through the API', async () => {
    const api = createApiMock();
    const updateServiceCallStatus = vi.spyOn(api, 'updateServiceCallStatus');
    TestBed.overrideProvider(ApiService, { useValue: api });
    const fixture = TestBed.createComponent(ServiceCallStatusUpdate);
    fixture.componentRef.setInput('serviceCall', call);
    await fixture.whenStable();
    const saved = vi.fn();
    fixture.componentInstance.saved.subscribe(saved);

    fixture.nativeElement.querySelector('.add-part-button').click();
    fixture.detectChanges();
    const name = fixture.nativeElement.querySelector('input[name="partName"]') as HTMLInputElement;
    name.value = 'Door Sensor';
    fixture.nativeElement
      .querySelector('.part-dialog form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.parts-list')?.textContent).toContain(
      'Door Sensor',
    );
    const status = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    status.value = 'Completed';
    status.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const photoInput = fixture.nativeElement.querySelector('.photo-input') as HTMLInputElement;
    Object.defineProperty(photoInput, 'files', {
      value: [new File(['photo'], 'lift.png', { type: 'image/png' })],
    });
    photoInput.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() =>
      expect(fixture.nativeElement.querySelector('.photo-list img')).toBeTruthy(),
    );

    const voiceInput = fixture.nativeElement.querySelector('.voice-input') as HTMLInputElement;
    Object.defineProperty(voiceInput, 'files', {
      value: [new File(['audio'], 'voice-note.webm', { type: 'audio/webm' })],
    });
    voiceInput.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() =>
      expect(fixture.nativeElement.querySelector('.voice-list audio')).toBeTruthy(),
    );

    fixture.nativeElement
      .querySelector('.status-form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ status: 'Completed' }));
    expect(updateServiceCallStatus).toHaveBeenCalledWith(
      call.id,
      expect.objectContaining({ status: 'Completed' }),
      {
        photos: [expect.stringMatching(/^data:image\/png;base64,/)],
        voiceNotes: [expect.stringMatching(/^data:audio\/webm;base64,/)],
      },
    );
  });

  it('blocks technicians from updating a service call assigned to another technician', async () => {
    const updateServiceCallStatus = vi.fn(() => of(call));
    TestBed.overrideProvider(ApiService, {
      useValue: {
        ...createApiMock(),
        getTechnicians: () =>
          of([
            {
              id: 2,
              name: 'Technician User',
              email: 'tech@example.com',
              phone: '555-0100',
              status: 'Available' as const,
            },
          ]),
        updateServiceCallStatus,
      },
    });
    TestBed.inject(AuthService).setSession(
      'technician-token',
      { id: 20, email: 'tech@example.com', fullName: 'Technician User', role: 'TECHNICIAN' },
      3600,
      'Bearer',
    );

    const fixture = TestBed.createComponent(ServiceCallStatusUpdate);
    fixture.componentRef.setInput('serviceCall', { ...call, assignedTechnicianId: 3 });
    await fixture.whenStable();
    fixture.nativeElement
      .querySelector('.status-form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(updateServiceCallStatus).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'only update service calls assigned to you',
    );
  });

  it('updates an assigned call without allowing a technician reassignment', async () => {
    const updateServiceCallStatus = vi.fn(
      (..._args: Parameters<ApiService['updateServiceCallStatus']>) =>
        of({ ...call, assignedTechnicianId: 2 }),
    );
    TestBed.overrideProvider(ApiService, {
      useValue: {
        ...createApiMock(),
        getTechnicians: () =>
          of([
            {
              id: 2,
              name: 'Technician User',
              email: 'tech@example.com',
              phone: '555-0100',
              status: 'Available' as const,
            },
          ]),
        updateServiceCallStatus,
      },
    });
    TestBed.inject(AuthService).setSession(
      'technician-token',
      { id: 20, email: 'tech@example.com', fullName: 'Technician User', role: 'TECHNICIAN' },
      3600,
      'Bearer',
    );

    const fixture = TestBed.createComponent(ServiceCallStatusUpdate);
    fixture.componentRef.setInput('serviceCall', { ...call, assignedTechnicianId: 2 });
    await fixture.whenStable();
    fixture.nativeElement
      .querySelector('.status-form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(updateServiceCallStatus).toHaveBeenCalledOnce();
    expect(updateServiceCallStatus.mock.calls[0][1]).not.toHaveProperty('technicianId');
  });
});

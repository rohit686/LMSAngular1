import { TestBed } from '@angular/core/testing';
import type { ServiceCall } from '../api.models';
import { ServiceCallDetails } from './service-call-details';

describe('ServiceCallDetails', () => {
  const call: ServiceCall = {
    id: 1,
    callNumber: 'SC-2025-00045',
    projectId: 1,
    elevatorId: 1,
    title: 'Door issue',
    issue: 'Door closing slowly and making noise.',
    priority: 'High',
    status: 'Open',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceCallDetails],
    }).compileComponents();
  });

  it('renders the service call details', async () => {
    const fixture = TestBed.createComponent(ServiceCallDetails);
    fixture.componentRef.setInput('serviceCalls', [call]);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('#call-number')?.textContent).toContain(
      'SC-2025-00045',
    );
    expect(fixture.nativeElement.textContent).toContain('Project ID');
    expect(fixture.nativeElement.textContent).toContain('Door closing slowly and making noise.');
  });

  it('requests creating and updating service calls, and closes the call', async () => {
    const fixture = TestBed.createComponent(ServiceCallDetails);
    fixture.componentRef.setInput('serviceCalls', [call]);
    await fixture.whenStable();
    const updateRequested = vi.fn();
    const statusChange = vi.fn();
    const createRequested = vi.fn();
    fixture.componentInstance.updateRequested.subscribe(updateRequested);
    fixture.componentInstance.statusChange.subscribe(statusChange);
    fixture.componentInstance.createRequested.subscribe(createRequested);
    fixture.nativeElement.querySelector('.call-actions button:first-child').click();
    expect(createRequested).toHaveBeenCalled();
    fixture.nativeElement.querySelector('.call-actions button:nth-child(2)').click();

    expect(updateRequested).toHaveBeenCalled();
    fixture.nativeElement.querySelector('.close-button').click();
    expect(statusChange).toHaveBeenCalledWith('Completed');
  });
});

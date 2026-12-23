import { TestBed } from '@angular/core/testing';
import { ApiService } from '../api.service';
import { createApiMock } from '../test-support/api.mock';
import { ServiceCallCreate } from './service-call-create';

describe('ServiceCallCreate', () => {
  let api: ReturnType<typeof createApiMock>;

  beforeEach(async () => {
    api = createApiMock();
    vi.spyOn(api, 'createServiceCall');
    await TestBed.configureTestingModule({
      imports: [ServiceCallCreate],
      providers: [{ provide: ApiService, useValue: api }],
    }).compileComponents();
  });

  it('creates a service call for the selected project and elevator', async () => {
    const fixture = TestBed.createComponent(ServiceCallCreate);
    const saved = vi.fn();
    fixture.componentInstance.saved.subscribe(saved);
    await fixture.whenStable();
    fixture.detectChanges();

    const project = fixture.nativeElement.querySelector(
      'select[name="projectId"]',
    ) as HTMLSelectElement;
    project.value = '1';
    project.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    const elevator = fixture.nativeElement.querySelector(
      'select[name="elevatorId"]',
    ) as HTMLSelectElement;
    elevator.value = '2';
    (fixture.nativeElement.querySelector('input[name="title"]') as HTMLInputElement).value =
      'Door not closing';
    (fixture.nativeElement.querySelector('textarea[name="issue"]') as HTMLTextAreaElement).value =
      'The doors fail to close fully.';
    const form = fixture.nativeElement.querySelector('.service-call-form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(api.createServiceCall).toHaveBeenCalledWith({
      projectId: 1,
      elevatorId: 2,
      title: 'Door not closing',
      issue: 'The doors fail to close fully.',
      priority: 'High',
      status: 'Open',
      scheduledAt: undefined,
    });
    expect(saved).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 2,
        callNumber: 'SC-2025-00046',
        projectId: 1,
        elevatorId: 2,
      }),
    );
  });

  it('disables creation when no elevators are available for the selected project', async () => {
    const fixture = TestBed.createComponent(ServiceCallCreate);
    await fixture.whenStable();
    fixture.detectChanges();
    const project = fixture.nativeElement.querySelector(
      'select[name="projectId"]',
    ) as HTMLSelectElement;
    project.value = '2';
    project.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.save-button').disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain(
      'No elevators are assigned to this project.',
    );
  });
});

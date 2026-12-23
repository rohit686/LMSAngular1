import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { throwError } from 'rxjs';
import { ApiService } from '../api.service';
import { createApiMock } from '../test-support/api.mock';
import { Login } from './login';

describe('Login', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [{ provide: ApiService, useValue: createApiMock() }],
    }).compileComponents();
  });

  it('authenticates against the API and emits after receiving a token', async () => {
    const fixture = TestBed.createComponent(Login);
    const authenticated = vi.fn();
    fixture.componentInstance.authenticated.subscribe(authenticated);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const email = element.querySelector<HTMLInputElement>('#login-email')!;
    const password = element.querySelector<HTMLInputElement>('#login-password')!;
    email.value = 'admin@example.com';
    email.dispatchEvent(new Event('input', { bubbles: true }));
    password.value = 'secret';
    password.dispatchEvent(new Event('input', { bubbles: true }));
    element
      .querySelector<HTMLFormElement>('.login-form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(authenticated).toHaveBeenCalledOnce();
    expect(localStorage.getItem('lms_access_token')).toBe('test-token');
    expect(element.querySelector('.login-message')?.textContent?.trim()).toBe('');
  });

  it('shows an error when the API rejects the credentials', async () => {
    const api = {
      ...createApiMock(),
      login: () => throwError(() => new HttpErrorResponse({ status: 401 })),
    };
    TestBed.overrideProvider(ApiService, { useValue: api });
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const email = element.querySelector<HTMLInputElement>('#login-email')!;
    const password = element.querySelector<HTMLInputElement>('#login-password')!;
    email.value = 'admin@example.com';
    email.dispatchEvent(new Event('input', { bubbles: true }));
    password.value = 'wrong';
    password.dispatchEvent(new Event('input', { bubbles: true }));
    element
      .querySelector<HTMLFormElement>('.login-form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(element.querySelector('.login-message')?.textContent).toContain('Sign-in failed');
  });

  it('toggles password visibility accessibly', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const toggle = element.querySelector<HTMLButtonElement>('.password-toggle')!;

    toggle.click();
    fixture.detectChanges();

    expect(element.querySelector<HTMLInputElement>('#login-password')?.type).toBe('text');
    expect(toggle.getAttribute('aria-label')).toBe('Hide password');
  });
});

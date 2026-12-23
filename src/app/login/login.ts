import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, output, signal } from '@angular/core';
import { AuthService } from '../auth.service';

type LoginTheme = 'blue' | 'yellow';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  readonly authenticated = output<void>();
  readonly theme = input<LoginTheme>('blue');
  readonly themeChanged = output<LoginTheme>();
  private readonly auth = inject(AuthService);
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly passwordVisible = signal(false);
  protected readonly submitting = signal(false);
  protected readonly message = signal('');

  protected updateEmail(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.email.set(event.target.value);
      this.message.set('');
    }
  }

  protected updatePassword(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.password.set(event.target.value);
      this.message.set('');
    }
  }

  protected setTheme(event: Event): void {
    const theme = (event.target as HTMLSelectElement).value;
    if (theme !== 'blue' && theme !== 'yellow') {
      throw new Error(`Unsupported application theme: ${theme}`);
    }

    this.themeChanged.emit(theme);
  }

  protected signIn(event: SubmitEvent): void {
    event.preventDefault();
    const email = this.email().trim();
    const password = this.password();
    if (!email || !password || this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.message.set('');
    this.auth.login(email, password).subscribe({
      next: (response) => {
        this.auth.setSession(
          response.accessToken,
          response.user,
          response.expiresIn,
          response.tokenType,
        );
        this.submitting.set(false);
        this.authenticated.emit();
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.message.set(
          error instanceof HttpErrorResponse && error.status === 0
            ? 'Unable to reach the server. Check that the API is running and try again.'
            : 'Sign-in failed. Check your email and password and try again.',
        );
      },
    });
  }

  protected showRecoveryMessage(): void {
    this.message.set('Please contact your system administrator to reset your password.');
  }

  protected showPolicyMessage(): void {
    this.message.set('Terms and privacy information is not configured.');
  }
}

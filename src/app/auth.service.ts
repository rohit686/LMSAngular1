import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import type { AuthUser } from './api.models';

const TOKEN_KEY = 'lms_access_token';
const USER_KEY = 'lms_user';
const TOKEN_TYPE_KEY = 'lms_token_type';
const EXPIRES_AT_KEY = 'lms_token_expires_at';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  readonly token = signal(this.readToken());
  readonly tokenType = signal(localStorage.getItem(TOKEN_TYPE_KEY) ?? 'Bearer');
  readonly user = signal<AuthUser | null>(this.readUser());
  readonly isAuthenticated = computed(() => Boolean(this.token()));

  login(email: string, password: string) {
    return this.api.login(email, password);
  }

  setSession(token: string, user: AuthUser, expiresIn: number, tokenType: string): void {
    if (!Number.isFinite(expiresIn) || expiresIn <= 0 || !tokenType.trim()) {
      throw new Error('The authentication response contains an invalid token lifetime or type.');
    }

    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_TYPE_KEY, tokenType);
    localStorage.setItem(EXPIRES_AT_KEY, String(Date.now() + expiresIn * 1000));
    this.token.set(token);
    this.tokenType.set(tokenType);
    this.user.set(user);
  }

  getAuthorizationHeader(): string | null {
    const token = this.token();
    if (!token) return null;

    const expiresAt = Number(localStorage.getItem(EXPIRES_AT_KEY));
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      this.logout();
      return null;
    }

    return `${this.tokenType()} ${token}`;
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_TYPE_KEY);
    localStorage.removeItem(EXPIRES_AT_KEY);
    this.token.set(null);
    this.tokenType.set('Bearer');
    this.user.set(null);
  }

  private readToken(): string | null {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;

    const expiresAt = Number(localStorage.getItem(EXPIRES_AT_KEY));
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_TYPE_KEY);
      localStorage.removeItem(EXPIRES_AT_KEY);
      return null;
    }

    return token;
  }

  private readUser(): AuthUser | null {
    const value = localStorage.getItem(USER_KEY);
    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value) as AuthUser;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  }
}

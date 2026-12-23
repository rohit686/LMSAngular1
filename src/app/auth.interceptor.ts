import { HttpContextToken, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import type { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const PRESERVE_SESSION_ON_401 = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  if (!request.url.startsWith('/api/') || request.url === '/api/auth/login') {
    return next(request);
  }

  const authorization = auth.getAuthorizationHeader();
  const authenticatedRequest = authorization
    ? request.clone({ setHeaders: { Authorization: authorization } })
    : request;

  return next(authenticatedRequest).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        auth.token() &&
        !request.context.get(PRESERVE_SESSION_ON_401)
      ) {
        auth.logout();
      }
      return throwError(() => error);
    }),
  );
};

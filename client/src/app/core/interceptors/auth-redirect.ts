// auth-redirect.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authRedirectInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((err) => {
      if (err.status === 401 && err.error?.reason === 'token-revoked') {
        router.navigate(['/login']);
        console.log("Redirecting to Login from Redirect interceptor")
      }
      return throwError(() => err);
    })
  );
};
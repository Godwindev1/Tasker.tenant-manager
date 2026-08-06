// auth.guard.ts
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { CanActivateFn } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';

//NEW Addition for Auth Guard TO TEST
export const authGuard: CanActivateFn = async () => {
  const http = inject(HttpClient);
  const router = inject(Router);

  try {
    const { authenticated } = await firstValueFrom(
      http.get<{ authenticated: boolean }>('http://localhost:4000/api/tenant/session', { withCredentials: true })
    );
    if (authenticated) return true;
  } catch {
    // fall through to redirect
  }

  router.navigate(['auth/login']);
  return false;
};
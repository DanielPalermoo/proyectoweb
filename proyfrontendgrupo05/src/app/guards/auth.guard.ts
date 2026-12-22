import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LoginApi } from '../services/login-api';

export const authGuard: CanActivateFn = (route) => {
  const loginApi = inject(LoginApi);
  const router = inject(Router);

  if (!loginApi.userLoggedIn()) {
    router.navigate(['/login-jwt']);
    return false;
  }

  const roles = route.data?.['roles'] as string[] | undefined;

  if (!roles) {
    return true;
  }

  if (loginApi.hasRole(roles)) {
    return true;
  }

  router.navigate(['/']);
  return false;
};

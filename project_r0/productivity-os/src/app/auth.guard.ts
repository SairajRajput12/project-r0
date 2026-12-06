import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './shared/services/auth.service';

import { map } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.checkSession().pipe(
    map(isLoggedIn =>
      isLoggedIn ? true : router.parseUrl('/login')
    )
  );
};

export const loginGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.checkSession().pipe(
    map(isLoggedIn =>
      isLoggedIn ? router.parseUrl('/panel') : true
    )
  );
};

export const rootGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.checkSession().pipe(
    map(isLoggedIn =>
      isLoggedIn ? router.parseUrl('/panel') : router.parseUrl('/login')
    )
  );
};

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router); 
  const authToken = sessionStorage.getItem('authToken'); 

  const isAuthPage = state.url.includes('/auth');

  if (authToken) {
  if (isAuthPage) {
      return router.createUrlTree(['/home']); 
    }
    return true;
  } else {
    if (isAuthPage) {
      return true;
    }
    return router.createUrlTree(['/auth']); 
  }
};
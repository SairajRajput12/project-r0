import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: '', 
    loadComponent: () => import('./auto-form/auth-form.component').then(m => m.LoginComponent), 
  }, 
  {
    path: 'get-recovery-code', 
    loadComponent: () => import('./recovery-code/recovery-code.component').then(m => m.RecoveryCodeComponent)
  }
]

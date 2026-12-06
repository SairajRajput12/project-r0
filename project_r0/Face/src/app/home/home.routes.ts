import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: '', 
    loadComponent: () => import('./dashboard-v3/dashboard-v3.component').then(m => m.DashboardV3Component), 
  }, 
  {
    path: 'task-management', 
    loadComponent: () => import('./task/task.component').then(m => m.TaskComponent)
  },
  {
    path: 'dashboard', 
    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'dashboard-v2', 
    loadComponent: () => import('./dashboard-v2/dashboard-v2.component').then(m => m.DashboardV2Component)
  }
]

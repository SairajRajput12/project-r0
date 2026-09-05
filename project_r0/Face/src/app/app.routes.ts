import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
export const routes: Routes = [
    {
        path: '', 
        redirectTo:'auth',
        pathMatch: 'full'
    },
    {
        path: 'home', 
        loadComponent: () => import('./home/home.component').then(m => m.HomeComponent), 
        loadChildren: () => import('./home/home.routes').then(m => m.AUTH_ROUTES),
        canActivate: [authGuard]
    }, 
    {
        path: 'auth', 
        loadComponent: () => import('./auth/auth.component').then(m => m.AuthComponent),
        loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES), 
    }, 
    {
        path: '**', 
        redirectTo: 'home'
    }
];

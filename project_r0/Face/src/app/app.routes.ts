import { Routes } from '@angular/router';
export const routes: Routes = [
    {
        path: '', 
        redirectTo:'/auth',
        pathMatch: 'full'
    },
    {
        path: 'home', 
        loadComponent: () => import('./home/home.component').then(m => m.HomeComponent)
    }, 
    {
        path: 'auth', 
        loadComponent: () => import('./auth/auth.component').then(m => m.AuthComponent),
        loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES)
    }
];

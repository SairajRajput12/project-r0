import { Routes } from '@angular/router';
import { GlobalErrorComponent } from './shared/components/global-error/global-error.component';
import { authGuard, loginGuard } from './auth.guard';
import { DashboardShellComponent } from './shared/components/dashboard-shell/dashboard-shell.component';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent).catch(() => import('./shared/components/global-error/global-error.component').then(m => m.GlobalErrorComponent)),
        canActivate: [loginGuard],
        title: 'Login'
    },
    {
        path: 'panel',
        component: DashboardShellComponent,
        canActivate: [authGuard],
        children: [
            {
                path: 'overview',
                loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
                title: 'Overview'
            },
            {
                path: 'tasks',
                loadComponent: () => import('./features/tasks/tasks.component').then(m => m.TasksComponent),
                title: 'Tasks'
            },
            {
                path: 'task-detail', 
                loadComponent: () => import('./features/task-detail/task-detail.component').then(m => m.TaskDetailComponent),
                title: 'Task-Detail',
                canDeactivate: [unsavedChangesGuard]
            },
            {
                path: 'task-add', 
                loadComponent: () => import('./features/task-creation/task-creation.component').then(m => m.TaskCreationComponent), 
                title: 'Task-Add'
            },
            {
                path: 'notes',
                loadComponent: () => import('./features/notes/notes.component').then(m => m.NotesComponent),
                title: 'Notes'
            },
            {
                path: 'activity',
                loadComponent: () => import('./features/activity/activity.component').then(m => m.ActivityComponent),
                title: 'Activity'
            },
            {
                path: 'focus',
                loadComponent: () => import('./features/focus/focus.component').then(m => m.FocusComponent),
                title: 'Focus'
            },
            {
                path: 'settings',
                loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent),
                title: 'Settings'
            },
            {
                path: '',
                redirectTo: 'overview',
                pathMatch: 'full'
            }
        ]
    },
    {
        path: 'error',
        component: GlobalErrorComponent,
        data: {
            code: '500',
            title: 'Something went wrong',
            message: 'Please try again later.',
            homeLink: '/login'
        }
    },
    {
        path: '',
        redirectTo: '/login',
        pathMatch: 'full'
    },
    {
        path: '**',
        component: GlobalErrorComponent,
        data: {
            code: '404',
            title: 'Page not found',
            message: 'The page you\'re looking for doesn\'t exist or may have been moved.',
            homeLink: '/login'
        }
    }
];

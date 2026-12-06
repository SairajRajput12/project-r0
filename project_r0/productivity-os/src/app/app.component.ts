import { Component, signal } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterOutlet } from '@angular/router';
import { HealthBackendService } from './core/services/health-backend.service';
import {MaterialLoaderComponent} from './shared/components/material-loader/material-loader.component';
import { AppErrorStateService } from './core/services/app-error-state.service';
@Component({
  standalone: true, 
  selector: 'app-root',
  imports: [RouterOutlet,MaterialLoaderComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title: string = 'productivity-os';
  appState: string = 'loading';   

  constructor(private health: HealthBackendService,private appError: AppErrorStateService,private router: Router){
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.isLoading.set(true);
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        this.isLoading.set(false);
      }
    });
  }
  isLoading = signal(false);

  ngOnInit(): void {
    this.checkHealth(); 
  }
  

  checkHealth(): void {
    this.isLoading.set(true); 
    this.health.healthCheck().subscribe({
      next: () => {
        this.isLoading.set(false);
      },
      error: (error) => {
        this.isLoading.set(false);;
        this.appError.setError({
          code: String(error?.status || '500'), 
          title: error?.status === 0 ? 'Backend unavailable' : 'Something went wrong', 
          message: error?.status === 0 ? 'The server is not responding. please try again.' : error?.message || 'Please try again later.',
          homeLink: '/login'
        });
        this.router.navigate(['/error']); 
      }
    });
  }
}

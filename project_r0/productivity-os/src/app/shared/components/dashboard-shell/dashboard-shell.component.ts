import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DashboardSidebarComponent } from '../dashboard-sidebar/dashboard-sidebar.component';
import { SettingsService } from '../../../features/settings/settings.service';

@Component({
  selector: 'app-dashboard-shell',
  imports: [DashboardSidebarComponent, RouterOutlet],
  templateUrl: './dashboard-shell.component.html',
  styleUrl: './dashboard-shell.component.scss'
})
export class DashboardShellComponent {
  private settingsService = inject(SettingsService);
  sidebarOpen = false;
  ngOnInit(): void {
    this.settingsService.applyMetadata(
      this.settingsService.getMetadata()
    );
  }
}

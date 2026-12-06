import { Component, output } from '@angular/core';

@Component({
  standalone: true,
  selector: 'app-account-settings',
  template: `
    <section class="settings-card danger-card">
      <div class="card-heading">
        <div>
          <h2>Account actions</h2>
          <p>Manage your account and active session.</p>
        </div>
        <span class="section-icon">♢</span>
      </div>

      <div class="setting-row">
        <div>
          <strong>Sign out</strong>
          <p>Sign out from your current account.</p>
        </div>
        <button class="logout-btn" type="button" (click)="logout.emit()">Sign out</button>
      </div>
    </section>
  `,
  styleUrl: './account-settings.component.scss'   
})
export class AccountSettingsComponent {
  logout = output<void>();
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, Observable, tap } from 'rxjs';
import { environment } from '../../../environment/environment';
import { ProfileSettingsComponent } from'./profile-settings/profile-settings.component';
import { AppearanceSettingsComponent } from './appearance-settings/appearance-settings.component';
import { FocusSettingsComponent } from './focus-settings/focus-settings.component';
import { AccountSettingsComponent } from './account-settings/account-settings.component';
import { SettingsService } from './settings.service';
import { setUserTimezone } from '../../core/shared/timezone';
import { AuthService } from '../../shared/services/auth.service';

export type SettingsTab = 'profile' | 'appearance' | 'focus' | 'account';
@Component({
  standalone: true,
  selector: 'app-settings',
  imports: [
    ReactiveFormsModule,
    ProfileSettingsComponent,
    // AppearanceSettingsComponent,
    FocusSettingsComponent,
    AccountSettingsComponent
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss'
})
export class SettingsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  protected settingsService = inject(SettingsService);
  private authService = inject(AuthService);

  activeTab = signal<SettingsTab>('profile');

  private metadata = this.settingsService.getMetadata();
  private userProfile = this.settingsService.getUserProfile();

  settingsForm = this.fb.group({
    profile: this.fb.group({
      name: [this.userProfile.name],
      email: [this.userProfile.email],
      timezone: [this.metadata.preferences?.timezone ?? 'Asia/Kolkata'],
      backgroundUrl: [this.metadata.preferences?.backgroundUrl ?? '']  
    }),
    appearance: this.fb.group({
      theme: [this.metadata.appearance?.theme ?? 'Dark'],
      accentColor: [this.metadata.appearance?.accentColor ?? 'blue'],
      compactMode: [this.metadata.appearance?.compactMode ?? false]
    }),
    focus: this.fb.group({
      pomodoroDuration: [this.metadata.focus?.pomodoroDuration ?? 25],
      shortBreak: [this.metadata.focus?.shortBreak ?? 5],
      longBreak: [this.metadata.focus?.longBreak ?? 15],
      longBreakInterval: [this.metadata.focus?.longBreakInterval ?? 4],
      autoStart: [this.metadata.focus?.autoStart ?? false]
    })
  });

  ngOnInit(): void {
    this.settingsForm.get('profile.name')?.disable();
    this.settingsForm.get('profile.email')?.disable();

    this.settingsForm.valueChanges.subscribe(() => {
      if (this.settingsForm.dirty) {
        this.settingsService.saveStatus.set('unsaved');
      }
    });
  }

  setTab(tab: SettingsTab): void {
    this.activeTab.set(tab);
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.authService.clearSession();
      this.router.navigate(['/login']);
    });
  }

  saveChanges(): void {
    if (this.settingsForm.invalid) return;

    this.settingsService.saveSettings(this.settingsForm.getRawValue()).subscribe({
      next: () => {
        this.settingsForm.markAsPristine();

        // ✅ sync timezone to sessionStorage so timezone utils pick it up immediately
        const tz = this.settingsForm.get('profile.timezone')?.value;
        if (tz) setUserTimezone(tz);
      }
    });
  }
}
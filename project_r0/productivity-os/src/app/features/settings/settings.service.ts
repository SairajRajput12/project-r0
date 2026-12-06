import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, tap } from 'rxjs';
import { environment } from '../../../environment/environment';
import { setUserTimezone } from '../../core/shared/timezone';

export interface UserMetadata {
  appearance?: {
    theme: string;
    accentColor: string;
    compactMode: boolean;
  };
  focus?: {
    pomodoroDuration: number;
    shortBreak: number;
    longBreak: number;
    longBreakInterval: number;
    autoStart: boolean;
  };
  preferences?: {
    timezone: string;
    backgroundUrl?: string;
  };
}

export interface UserProfile {
  name: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private http = inject(HttpClient);

  saveStatus = signal<'saved' | 'unsaved' | 'saving' | 'error'>('saved');

  constructor() {
    this.applyMetadata(this.getMetadata());
  }

  getMetadata(): UserMetadata {
    try {
      return JSON.parse(sessionStorage.getItem('userMetadata') ?? '{}');
    } catch {
      return {};
    }
  }

  getUserProfile(): UserProfile {
    return {
      name:  sessionStorage.getItem('userName') ?? '',
      email: sessionStorage.getItem('email')    ?? '',
    };
  }

  saveSettings(formValue: any): Observable<unknown> {
    const previousMetadata = this.getMetadata();
    this.saveStatus.set('saving');

    const updatedMetadata: UserMetadata = {
      ...previousMetadata,
      appearance:  formValue.appearance,
      focus:       formValue.focus,
      preferences: {
        timezone:      formValue.profile.timezone,
        backgroundUrl: formValue.profile.backgroundUrl,
      },
    };

    return forkJoin([
      this.http.patch(`${environment.commonService}/api/auth/metadata`,
        { field: 'appearance',  value: updatedMetadata.appearance }),
      this.http.patch(`${environment.commonService}/api/auth/metadata`,
        { field: 'focus',       value: updatedMetadata.focus }),
      this.http.patch(`${environment.commonService}/api/auth/metadata`,
        { field: 'preferences', value: updatedMetadata.preferences }),
    ]).pipe(
      tap({
        next: () => {
          sessionStorage.setItem('userMetadata', JSON.stringify(updatedMetadata));
          this.applyMetadata(updatedMetadata);  // ✅ applies + syncs timezone
          this.saveStatus.set('saved');
        },
        error: () => {
          this.applyMetadata(previousMetadata); // ✅ revert UI on failure
          this.saveStatus.set('error');
        }
      })
    );
  }

  applyMetadata(metadata: UserMetadata): void {
    const appearance  = metadata.appearance;
    const preferences = metadata.preferences;
    const timezone    = preferences?.timezone ?? 'Asia/Kolkata';

    // ✅ single source of truth for timezone
    setUserTimezone(timezone);
    document.documentElement.setAttribute('data-timezone', timezone);

    const accentColors: Record<string, string> = {
      blue:   '#6689e8',
      purple: '#9872e8',
      green:  '#39b98a',
      orange: '#e99b52',
    };

    document.documentElement.style.setProperty(
      '--accent',
      accentColors[appearance?.accentColor ?? 'blue']
    );

    document.documentElement.setAttribute(
      'data-theme',
      appearance?.theme?.toLowerCase() ?? 'dark'
    );

    document.documentElement.classList.toggle(
      'compact-mode',
      appearance?.compactMode === true
    );

    const shell = document.querySelector<HTMLElement>('.dashboard-shell');
    if (shell) {
      if (preferences?.backgroundUrl) {
        shell.style.backgroundImage    = `linear-gradient(rgba(12,14,22,.22), rgba(8,9,17,.52)), url("${preferences.backgroundUrl}")`;
        shell.style.backgroundSize     = 'cover';
        shell.style.backgroundPosition = 'center';
        shell.style.backgroundRepeat   = 'no-repeat';
      } else {
        shell.style.removeProperty('background-image');
      }
    }
  }
}
import { Component, inject, OnInit } from '@angular/core';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-profile-settings',
  imports: [ReactiveFormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  template: `
    <section class="settings-card" formGroupName="profile">
      <div class="card-heading">
        <div>
          <h2>Profile information</h2>
          <p>Manage your personal account information.</p>
        </div>
        <span class="section-icon">♙</span>
      </div>

      <div class="profile-avatar">
        <div class="avatar">{{ avatarInitial }}</div>
        <div>
          <strong>{{ form.get('profile.name')?.value || 'Your profile' }}</strong>
          <p>Personal workspace</p>
        </div>
      </div>

      <div class="form-grid">
        <div class="form-field">
          <label for="username">Username</label>
            <input id="username"
                 type="text"
                 formControlName="name"
                 placeholder="Enter your username">
            <small>Your display name across the application.</small>
        </div>

        <div class="form-field">
          <label for="email">Email address</label>
          <input id="email"
            type="email"
            formControlName="email"
            placeholder="Enter your email">  
          <small>Used for account identification.</small>
        </div>

        <div class="form-field full-width">
          <label for="timezone">Timezone</label>
          <select id="timezone" formControlName="timezone">
            <option value="Asia/Kolkata">Asia/Kolkata (UTC+05:30)</option>
            <option value="UTC">UTC</option>
            <option value="America/New_York">America/New_York</option>
            <option value="Europe/London">Europe/London</option>
          </select>
          <small>Used for daily metrics and activity calculations.</small>
        </div>
      </div>
      <div class="form-field full-width">
        <label for="bg-url">Background image URL</label>
        <div class="url-input-wrap">
          <span class="url-icon">🖼</span>
          <input
            id="bg-url"
            type="url"
            formControlName="backgroundUrl"
            placeholder="https://example.com/image.jpg"
            (input)="onBgUrlInput()"
          />
          @if (bgPreviewUrl) {
            <button type="button" class="url-clear"
              (click)="clearBgUrl()">✕</button>
          }
        </div>
        <small>Paste any image URL to use as your app background.</small>

        <!-- Preview -->
        @if (bgPreviewUrl) {
          <div class="bg-preview">
            <img [src]="bgPreviewUrl" alt="Background preview"
              (error)="onImgError()" (load)="onImgLoad()" />
            <div class="bg-preview-label">
              @if (imgValid) {
                <span class="valid">✓ Valid image</span>
              } @else {
                <span class="invalid">✗ Could not load image</span>
              }
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styleUrl: './profile-settings.component.scss'   
})
export class ProfileSettingsComponent implements OnInit {
  private parentForm = inject(FormGroupDirective);

  bgPreviewUrl = '';
  imgValid     = false;
  private previewTimer: any;

  ngOnInit(): void {
    this.form.get('profile.name')?.disable();
    this.form.get('profile.email')?.disable();
  }

  get form() {
    return this.parentForm.control;
  }

  get avatarInitial(): string {
    const name = this.form.get('profile.name')?.value || 'U';
    return name.charAt(0).toUpperCase();
  }
  onBgUrlInput(): void {
    clearTimeout(this.previewTimer);
    const url = this.form.get('profile.backgroundUrl')?.value?.trim();

    if (!url) {
      this.bgPreviewUrl = '';
      this.imgValid     = false;
      this.applyBackground('');
      return;
    }

    // Debounce preview by 600ms so it doesn't fire on every keystroke
    this.previewTimer = setTimeout(() => {
      this.bgPreviewUrl = url;
      this.imgValid     = false;
    }, 600);
  }

  onImgLoad(): void {
    this.imgValid = true;
    this.applyBackground(this.bgPreviewUrl);
  }

  onImgError(): void {
    this.imgValid = false;
  }

  clearBgUrl(): void {
    this.form.get('profile.backgroundUrl')?.setValue('');
    this.form.markAsDirty();
    this.bgPreviewUrl = '';
    this.imgValid     = false;
    this.applyBackground('');
  }

  // Apply to the shell's background element
  private applyBackground(url: string): void {
    const shell = document.querySelector('.app-bg') as HTMLElement
               ?? document.querySelector('.shell-bg') as HTMLElement
               ?? document.body;

    if (url) {
      shell.style.backgroundImage = `url('${url}')`;
      shell.style.backgroundSize  = 'cover';
      shell.style.backgroundPosition = 'center';
    } else {
      shell.style.backgroundImage = '';
    }
  }

}

import { Component, inject } from '@angular/core';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-appearance-settings',
  imports: [ReactiveFormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  template: `
    <section class="settings-card" formGroupName="appearance">
      <div class="card-heading">
        <div>
          <h2>Appearance</h2>
          <p>Personalize how your workspace looks.</p>
        </div>
        <span class="section-icon">◐</span>
      </div>

      <div class="setting-row">
        <div>
          <strong>Application theme</strong>
          <p>Choose your preferred appearance.</p>
        </div>
        <select formControlName="theme">
          <option value="Dark">Dark</option>
          <option value="Light">Light</option>
          <option value="System">System</option>
        </select>
      </div>

      <div class="setting-row">
        <div>
          <strong>Accent color</strong>
          <p>Choose your application's primary color.</p>
        </div>
        <div class="color-options">
          @for (color of accentColors; track color) {
            <button
              type="button"
              class="color-dot"
              [class]="color"
              [class.selected]="selectedColor === color"
              [attr.aria-label]="color"
              (click)="selectColor(color)">
            </button>
          }
        </div>
      </div>

      <div class="setting-row">
        <div>
          <strong>Compact mode</strong>
          <p>Reduce spacing across application screens.</p>
        </div>
        <label class="switch">
          <input type="checkbox" formControlName="compactMode">
          <span></span>
        </label>
      </div>
    </section>
  `,
  styleUrl: './appearance-settings.component.scss'   
})

export class AppearanceSettingsComponent {
private parentForm = inject(FormGroupDirective);
  accentColors = ['blue', 'purple', 'green', 'orange'];

  get selectedColor(): string {
    return this.parentForm.control.get('appearance.accentColor')?.value;
  }

  selectColor(color: string): void {
    this.parentForm.control.get('appearance.accentColor')?.setValue(color);
    this.parentForm.control.markAsDirty();
  }
}

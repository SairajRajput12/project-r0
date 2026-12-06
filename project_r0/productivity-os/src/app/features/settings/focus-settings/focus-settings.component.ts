import { Component } from '@angular/core';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-focus-settings',
  imports: [ReactiveFormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  template: `
    <section class="settings-card" formGroupName="focus">
      <div class="card-heading">
        <div>
          <h2>Focus preferences</h2>
          <p>Configure your default focus session experience.</p>
        </div>
        <span class="section-icon">◷</span>
      </div>

      <div class="duration-grid">
        <div class="form-field">
          <label for="pomodoro">Pomodoro duration</label>
          <div class="input-suffix">
            <input id="pomodoro" type="number" min="1" max="180" formControlName="pomodoroDuration">
            <span>min</span>
          </div>
        </div>

        <div class="form-field">
          <label for="short-break">Short break</label>
          <div class="input-suffix">
            <input id="short-break" type="number" min="1" max="60" formControlName="shortBreak">
            <span>min</span>
          </div>
        </div>

        <div class="form-field">
          <label for="long-break">Long break</label>
          <div class="input-suffix">
            <input id="long-break" type="number" min="1" max="120" formControlName="longBreak">
            <span>min</span>
          </div>
        </div>

        <div class="form-field">
          <label for="interval">Long break interval</label>
          <div class="input-suffix">
            <input id="interval" type="number" min="1" max="12" formControlName="longBreakInterval">
            <span>sessions</span>
          </div>
        </div>
      </div>

      <div class="setting-row">
        <div>
          <strong>Auto-start next session</strong>
          <p>Automatically start the next focus or break session.</p>
        </div>
        <label class="switch">
          <input type="checkbox" formControlName="autoStart">
          <span></span>
        </label>
      </div>
    </section>
  `,
  styleUrl: './focus-settings.component.scss'   
})
export class FocusSettingsComponent {

}

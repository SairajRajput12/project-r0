import { Component, inject, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { LoginService } from './login.service';
import { LoginModel } from './login.model';
import { MaterialLoaderComponent } from '../../shared/components/material-loader/material-loader.component';
import { ToasterService } from '../../shared/services/toaster.service';
import { ErrorResponse } from '../../shared/utils/errorResponse.model';
import { Router } from '@angular/router';
import { SettingsService } from '../settings/settings.service';
type AuthMode = 'login' | 'signup';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MaterialLoaderComponent
  ],
  providers: [LoginService],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  hidePassword = true;
  private fb = inject(FormBuilder);
  private loginService = inject(LoginService);
  private toaster = inject(ToasterService); 
  private router = inject(Router); 

  form = this.fb.nonNullable.group({
    username: [
      '',
      [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z0-9_]+$/)]
    ],
    email: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)
      ]
    ],
    password: [
      '',
      [Validators.required, Validators.minLength(6), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).{6,}$/)]
    ],
    rememberMe: [false]
  });

  mode: WritableSignal<AuthMode> = signal('login');
  isLoading: WritableSignal<boolean> = signal(false); 

  changeMode(val: AuthMode): void {
    this.mode.set(val);
    this.form.reset(); 
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload: LoginModel = {
      name: this.form.value.username ?? '',
      email: this.form.value.email ?? '',
      password: this.form.value.password ?? ''
    };

    const request$ = this.mode() === 'login'
      ? this.loginService.login(payload)
      : this.loginService.register(payload);
    this.isLoading.set(true); 
    request$.subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.toaster.success(
          response?.message,
          'Close',
          3000
        );

        const user = response.user;
        sessionStorage.setItem('userId', user?.id?.toString() ?? '');
        sessionStorage.setItem('userName', user?.name ?? '');
        sessionStorage.setItem('email', user?.email ?? '');
        const metadata = user?.metadata ?? {};
        sessionStorage.setItem('userMetadata', JSON.stringify(metadata));
        sessionStorage.setItem(
          'userTimezone',
          metadata.preferences?.timezone ?? 'Asia/Kolkata'
        );
        this.router.navigate(['/panel']);
      },
      error: (error: any) => {
        this.isLoading.set(false);
        this.toaster.error(error?.error?.message || 'Something went wrong. Please try again.');
      }
    });
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }
}
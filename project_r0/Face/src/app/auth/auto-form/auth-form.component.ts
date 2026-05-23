import { Component } from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, NgIf],
  templateUrl: './auth-form.component.html',
  styleUrls: ['./auth-form.component.css']
})
export class LoginComponent {
  authType: 'login' | 'signup' = 'login';
  isLoading = false;
  feedbackMessage = '';

  authForm: FormGroup = new FormGroup({
    name: new FormControl('', []),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
    confirmPassword: new FormControl('', [])
  });

  ngOnInit(): void {
  }

  get isSignup(): boolean {
    return this.authType === 'signup';
  }

  get title(): string {
    return this.isSignup ? 'Create your account' : 'Welcome back';
  }

  get submitLabel(): string {
    return this.isSignup ? 'Create account' : 'Log in';
  }

  get toggleLabel(): string {
    return this.isSignup ? 'Log in' : 'Sign up';
  }

  toggleAuthMode(): void {
    this.authType = this.isSignup ? 'login' : 'signup';
    this.feedbackMessage = '';

    // adjust validators for signup vs login
    const nameControl = this.authForm.get('name');
    const confirmControl = this.authForm.get('confirmPassword');

    if (this.isSignup) {
      nameControl?.setValidators([Validators.required]);
      confirmControl?.setValidators([Validators.required]);
    } else {
      nameControl?.clearValidators();
      confirmControl?.clearValidators();
    }

    nameControl?.updateValueAndValidity();
    confirmControl?.updateValueAndValidity();

    this.authForm.reset();
  }

  authentication(): void {
    if (this.isLoading) {
      return;
    }

    const pw = this.authForm.get('password')?.value;
    const cpw = this.authForm.get('confirmPassword')?.value;

    if (this.isSignup && pw !== cpw) {
      this.feedbackMessage = 'Passwords do not match.';
      return;
    }

    if (this.authForm.invalid) {
      this.feedbackMessage = 'Please fill required fields correctly.';
      return;
    }

    this.feedbackMessage = '';
    this.isLoading = true;

    setTimeout(() => {
      this.isLoading = false;

      const values = this.authForm.value;

      if (this.isSignup) {
        console.log('Signup completed:', values);
        this.feedbackMessage = 'Account created successfully. Please log in.';
        this.authType = 'login';
        this.authForm.patchValue({ password: '', confirmPassword: '' });
      } else {
        console.log('Login attempt with:', values.email);
        this.feedbackMessage = 'Login successful.';
      }
    }, 1000);
  }

  resetPassword(): void {
    const email = this.authForm.get('email')?.value;
    if (email) {
      this.feedbackMessage = `Password reset link sent to ${email} (simulated).`;
    } else {
      this.feedbackMessage = 'Enter your email to reset password.';
    }
  }
}

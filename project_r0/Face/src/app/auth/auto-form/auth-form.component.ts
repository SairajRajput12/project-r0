import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthServiceService } from '../service/auth.service.service';
import { LoginResponse, SingupRespose } from '../model/auth.model';
import { toasterService } from '../../core/services/toaster.service';
import { Router } from '@angular/router';
@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth-form.component.html',
  styleUrls: ['./auth-form.component.css']
})
export class LoginComponent {
  authType: 'login' | 'signup' = 'login';
  isLoading = false;
  feedbackMessage = '';

  authForm: FormGroup = new FormGroup({
    name: new FormControl('', []),
    email: new FormControl('', [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)]),
    password: new FormControl('', [Validators.required]),
    confirmPassword: new FormControl('')
  });

  constructor(private authService: AuthServiceService,private toast: toasterService,private router: Router){}

  ngOnInit(): void {
    if(sessionStorage.getItem('authToken')){
      this.router.navigate(['/home']); 
    }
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
    const confirmControl = this.authForm.get('confirmPassword');

    if (this.isSignup) {
      confirmControl?.setValidators([Validators.required]);
    } else {
      confirmControl?.clearValidators();
    }

    confirmControl?.updateValueAndValidity();

    this.authForm.reset();
  }

  authentication(): void {
    if (this.isLoading) {
      return;
    }
    this.isLoading = true;

    if (this.authForm.invalid) {
      this.toast.showError('Please fill required fields correctly.');
      return;
    }

    if(this.isSignup){
      const pw = this.authForm.get('password')?.value;
      const cpw = this.authForm.get('confirmPassword')?.value;

      if (this.isSignup && pw !== cpw) {
        this.isLoading = false; 
        this.toast.showError('Passwords do not match.');
        return;
      }

    }
         
    setTimeout(() => {
      this.isLoading = false;
      const values = this.authForm.value;
      if (this.isSignup) {
        const {confirmPassword,...payload} = values;  
        this.authService.singup(payload).subscribe({
          next: (response: SingupRespose) => {
            sessionStorage.setItem('authToken',response.data?.token || '')
            this.toast.showSuccess('Account created successfully. Please log in.');
            this.authForm.patchValue({ password: '', confirmPassword: '' });
            this.authType = 'login';
            this.toggleAuthMode(); 
            this.router.navigate(['/auth/get-recovery-code'], { state: { recoveryKey: response.recovery_key,source:'auth' } });
          }, 
          error: (err) => {
              console.log(err); 
          }
        });
      } else {
        const {confirmPassword,...payload} = values; 
        this.authService.Login(payload).subscribe({
          next: (response: LoginResponse) => {
            sessionStorage.setItem('authToken',response.data?.token || ''); 
            sessionStorage.setItem('userName',response.data?.activityLogin?.metadata?.['name'] || '');

            this.authForm.patchValue({ password: '', confirmPassword: '' });
            this.toast.showSuccess('Login successful.');
            this.router.navigate(['/home']);
          }, 
          error: (err) => {
            console.log(err); 
          }
        })
      }
      this.authForm.reset();
    }, 1000);
  }

  resetPassword(): void {
    const email = this.authForm.get('email')?.value;
    if (email) {
      this.toast.showInfo(`Password reset link sent to ${email} (simulated).`);
    } else {
      this.toast.showError('Enter your email to reset password.');
    }
  }
}

import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-recovery-code',
  imports: [],
  templateUrl: './recovery-code.component.html',
  styleUrl: './recovery-code.component.css'
})
export class RecoveryCodeComponent {
  recoveryCode: string = '$2b$10$zaeKGdejcLpQEux4iAw7quhqQjotueMR0.YVUWZcx3LHGfdlBsGnW';
  isCopied: boolean = false;
  timer: number = 60; 
  private timerRef: any;

  ngOnInit(){
    this.recoveryCode = this.router.getCurrentNavigation()?.extras.state?.['recoveryKey'] || this.recoveryCode;
    const source = this.router.getCurrentNavigation()?.extras.state?.['source'] || '';
    if(source !== 'auth'){
      this.router.navigate(['/auth']);
      return; 
    }
    this.timerRef = setInterval(() => {
      this.timer --; 
      if(this.timer === 0){
        this.handleTimerExpiry(); 
      }
    },1000); 
  }
  
  ngOnDestroy(): void {
    this.clearTimer();
  }

  constructor(private router: Router) {}

  clearTimer(): void{
    if (this.timerRef) {
      clearInterval(this.timerRef);
    }
  }

  handleTimerExpiry(): void {
    this.clearTimer();    
    // navigtion to the home page will be done. 
    this.router.navigate(['/home']);
  }

  copyCode(): void {
    navigator.clipboard.writeText(this.recoveryCode)
      .then(() => {
        this.isCopied = true;
        
        setTimeout(() => {
          this.isCopied = false;
        }, 2000);
      })
      .catch(err => {
        console.error('Could not copy text: ', err);
      });
  } 
}
import { Component,inject} from '@angular/core'; 
import { Router, RouterLink, RouterOutlet, Routes } from '@angular/router';
import { AuthRequest, LoginResponse, SingupRespose } from './model/auth.model';
@Component({
  standalone: true, 
  selector: 'app-auth',
  imports: [ RouterOutlet],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})
export class AuthComponent {
  constructor(private router: Router) {}
}

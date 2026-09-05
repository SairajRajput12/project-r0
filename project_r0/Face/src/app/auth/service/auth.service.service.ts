import { Injectable } from '@angular/core';
import { AuthRequest, LoginData, LoginResponse, SingupRespose } from '../model/auth.model';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environment/environment.uat';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthServiceService {
  constructor(private http: HttpClient){}

  singup(singupData: AuthRequest): Observable<SingupRespose> {
    let url = `${environment?.commonService}/api/auth/register`;
    return this.http.post<SingupRespose>(url, singupData); 
  }

  Login(LoginData: LoginData): Observable<LoginResponse> {
    let url = `${environment?.commonService}/api/auth/login`; 
    return this.http.post<LoginResponse>(url, LoginData); 
  }

  getToken(): string | null {
    return (
      sessionStorage.getItem('access_token') ||
      sessionStorage.getItem('authToken') ||
      sessionStorage.getItem('token') ||
      null
    );
  }
  logout(){
  }
  refreshToken() {
  const refresh = sessionStorage.getItem('refreshToken');
  return this.http.post(`${environment.commonService}/auth/refresh`, { refreshToken: refresh });
}
}

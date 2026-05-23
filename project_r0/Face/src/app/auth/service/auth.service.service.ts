import { Injectable } from '@angular/core';
import { AuthRequest } from '../model/auth.model';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthServiceService {
  constructor(private http: HttpClient){}

  singup(singupData: AuthRequest){
    let url = 'http://localhost:5000/api/auth/register' 
    return this.http.post(url,singupData); 
  }

}

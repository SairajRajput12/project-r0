import { inject, Injectable } from "@angular/core";
import {environment} from '../../../environment/environment';
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { LoginModel, LoginResponseModel } from "./login.model";

@Injectable()
export class LoginService{
    http = inject(HttpClient); 

    public login(payload: LoginModel): Observable<LoginResponseModel>{
        let url = environment.commonService + '/api/auth/login';
        return this.http.post<LoginResponseModel>(url, payload); 
    }

    public register(payload: LoginModel): Observable<LoginResponseModel>{
        let url = environment.commonService + '/api/auth/register';
        return this.http.post<LoginResponseModel>(url, payload); 
    }
}
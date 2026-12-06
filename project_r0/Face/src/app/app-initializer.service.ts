import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {environment} from '../environment/environment.uat'; 

@Injectable({
  providedIn: 'root'
})
export class AppInitializerService {
  appState: 'loading' | 'ready'| 'unavailable' | 'available' = 'loading'; 
  constructor(private http: HttpClient) { }

  async initialize(){
    try {
      await firstValueFrom(
        this.http.get(`${environment.commonService}/api/health`, { responseType: 'text' })
      );
      this.appState = 'ready';
    } catch (error: any) {
      this.appState = 'unavailable';
    }

  }
}

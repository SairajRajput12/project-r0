import { Injectable } from "@angular/core";
import { environment } from "../../../environment/environment";
import { BackendHealthResponse } from "../models/backend-health.model";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
}) 
export class HealthBackendService {
    environmentUrl: string = environment?.commonService; 

    constructor(private http: HttpClient){}

    healthCheck(): Observable<BackendHealthResponse>{
        return this.http.get<BackendHealthResponse>(`${this.environmentUrl}/api/health`);
    }
}
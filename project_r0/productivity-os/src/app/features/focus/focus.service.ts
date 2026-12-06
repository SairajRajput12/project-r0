import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environment/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import {Observable} from 'rxjs'; 
import { ActivityResponse, FocusResponse, StartFocusResponse, StopFocusResponse } from "./focus.model";
@Injectable({
    providedIn: 'root'
})
export class focusService{
    commonService = environment.commonService; 
    private http = inject(HttpClient); 

    getSessionsViaUserId(): Observable<FocusResponse> {
        const url = `${this.commonService}/api/focus/sessions/user`;
        return this.http.get<FocusResponse>(url);
    }

    getActivityByUserId(params: HttpParams): Observable<ActivityResponse> {
        let url = `${this.commonService}/api/activitylog/getactivitylog`; 
        return this.http.get<ActivityResponse>(url,{params: params}); 
    }

    startFocusSession(taskId: number | undefined, mode: string): Observable<StartFocusResponse> {
        const url = `${this.commonService}/api/focus/start`;
        return this.http.post<StartFocusResponse>(url, { taskId, mode });
    }

    stopFocusSession(): Observable<StopFocusResponse> {
        const url = `${this.commonService}/api/focus/stop`;
        return this.http.post<StopFocusResponse>(url, {});
    }
}
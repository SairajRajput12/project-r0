import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environment/environment";
import { Observable } from "rxjs";
import { FocusResponse, MetricsResponse,StartFocusResponse,StopFocusResponse } from "./dashboard.model";
import { taskResponseModel } from "../../core/models/task.model";
import { getUserTimezone } from "../../core/shared/timezone";
@Injectable()
export class dashboardService {
    private http = inject(HttpClient); 

    
    fetchMetrics(): Observable<MetricsResponse> {
      const timezone = getUserTimezone(); 
    
      const params = new HttpParams().set('timezone', timezone);
      const url = `${environment.commonService}/api/metrics/getDashBoardData`;
    
      return this.http.get<MetricsResponse>(url, { params });
    }

    getFocusSessions(): Observable<FocusResponse>{
        let url = environment.commonService + '/api/focus/sessions/user'; 
        return this.http.get<FocusResponse>(url); 
    }

    startFocusSession(taskId: number): Observable<StartFocusResponse> {
      const url = environment.commonService + '/api/focus/start';
      return this.http.post<StartFocusResponse>(url, { taskId });
    }
    
    stopFocusSession(): Observable<StopFocusResponse> {
      const url = environment.commonService + '/api/focus/stop';
      return this.http.post<StopFocusResponse>(url, {});
    }

    getTasks(routeParams?: any): Observable<taskResponseModel> {
        let url = environment.commonService + '/api/task/getTasks'; 
        
        const queryParams = new HttpParams({ fromObject: routeParams || {} });

        return this.http.get<taskResponseModel>(url, { params: queryParams }); 
    }
}
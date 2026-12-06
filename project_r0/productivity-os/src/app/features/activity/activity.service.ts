import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ActivityFilters, ActivityLogResponse } from '../../core/models/activity.model';
import { environment } from '../../../environment/environment';


@Injectable({ providedIn: 'root' })
export class ActivityService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.commonService; 

  getActivityLog(filters: ActivityFilters): Observable<ActivityLogResponse> {
    let params = new HttpParams()
      .set('page',  (filters.page  ?? 1).toString())
      .set('limit', (filters.limit ?? 10).toString());

    if (filters.fromDate) params = params.set('fromDate', filters.fromDate);
    if (filters.toDate)   params = params.set('toDate',   filters.toDate);
    if (filters.type && filters.type !== 'all')
                          params = params.set('type',     filters.type);
    if (filters.search)   params = params.set('search',   filters.search);

    return this.http.get<ActivityLogResponse>(
      `${this.base}/api/activitylog/getactivitylog`, { params }
    );
  }
}
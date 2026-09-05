import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { FetchMatricsResponse } from './home.model';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environment/environment.uat';

@Injectable({
  providedIn: 'root'
})
export class HomeServiceService {
  private matricsDataSubject = new BehaviorSubject<FetchMatricsResponse | []>([]);
  public matricsData$ = this.matricsDataSubject.asObservable();

  constructor(private http: HttpClient) { }
  fetchMatrics(): Observable<FetchMatricsResponse | []> {
      let url = `${environment.commonService}/api/metrics/getDashBoardData`;
      return this.http.get<FetchMatricsResponse | []>(url); 
  }

  setMatricsData(data: FetchMatricsResponse | []) {
    this.matricsDataSubject.next(data);
  }

}

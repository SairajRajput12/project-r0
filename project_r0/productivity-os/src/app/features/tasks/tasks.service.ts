import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../../environment/environment";
import { taskResponseModel } from "../../core/models/task.model";

@Injectable({
    providedIn: 'root'
})
export class taskService {
    private readonly http = inject(HttpClient);
    commonService: string = environment.commonService;

    getTasks(params: HttpParams): Observable<taskResponseModel> {
        const url = this.commonService + '/api/task/getTasks';
        return this.http.get<taskResponseModel>(url, { params });
    }
}

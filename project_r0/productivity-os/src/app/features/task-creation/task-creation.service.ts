import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { TaskCreationRequest, TaskCreationResponse } from "../../core/models/task.model";
import { environment } from "../../../environment/environment";

@Injectable({
    providedIn: 'root'
})
export class TaskCreationService {
    private readonly http = inject(HttpClient);
    private readonly commonService: string = environment.commonService;

    createTask(payload: TaskCreationRequest): Observable<TaskCreationResponse> {
        const url = `${this.commonService}/api/task/addTask`;
        return this.http.post<TaskCreationResponse>(url, payload);
    }
}
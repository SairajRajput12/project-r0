import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environment/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { taskDetail, taskDetailResponse, TaskAddition, TaskAdditionResponse } from "../../core/models/task.model";

@Injectable()
export class taskDetailService{
    commonService: string = environment.commonService; 
    private http = inject(HttpClient); 
    
    getTaskDetail(task_id: number): Observable<taskDetailResponse>{
        let url = this.commonService + '/api/task/getTaskDetails/' + task_id;
        return this.http.get<taskDetailResponse>(url);
    }

    addTask(payload: TaskAddition): Observable<TaskAdditionResponse>{
        return this.http.post<TaskAdditionResponse>(`${this.commonService}/api/task/addTask`, payload);
    }

    addNote(task_id: number, note: { title: string; content: string }) {
        return this.http.post(`${this.commonService}/api/notes/addNote`, { task_id, ...note });
    }

    updateNote(task_id: number, id: number, note: { title: string; content: string }) {
        return this.http.post(`${this.commonService}/api/notes/addNote`, { id, task_id, ...note });
    }

    deleteNote(note_id: number) {
        return this.http.post(`${this.commonService}/api/notes/deleteNote/${note_id}`, {});
    }

    deleteTask(task_id: number) {
        return this.http.post(`${this.commonService}/api/task/deleteTask/${task_id}`, {});
    }
}
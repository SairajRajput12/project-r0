import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environment/environment';

@Injectable({
  providedIn: 'root',
})
export class NotesService {
  private readonly http = inject(HttpClient);
  private readonly commonService = environment.commonService;

  getNotes(
    task_id: number,
    page: number = 1,
    limit: number = 10,
    dateRange?: { fromDate?: string; toDate?: string }
  ): Observable<any> {
    const params: Record<string, string> = {
      task_id: String(task_id),
      page: String(page),
      limit: String(limit),
    };

    if (dateRange?.fromDate) params['fromDate'] = dateRange.fromDate;
    if (dateRange?.toDate) params['toDate'] = dateRange.toDate;

    return this.http.get(`${this.commonService}/api/notes/getNotes`, { params });
  }

  addNote(task_id: number| null, note: { title: string; content: string }): Observable<any> {
    return this.http.post(`${this.commonService}/api/notes/addNote`, { task_id, ...note });
  }

  updateNote(task_id: number, id: number, note: { title?: string; content?: string }): Observable<any> {
    return this.http.post(`${this.commonService}/api/notes/addNote`, { id, task_id, ...note });
  }

  deleteNote(note_id: number): Observable<any> {
    return this.http.post(`${this.commonService}/api/notes/deleteNote/${note_id}`, {});
  }
}

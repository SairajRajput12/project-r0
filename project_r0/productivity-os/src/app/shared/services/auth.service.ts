import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { environment } from '../../../environment/environment';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  metadata: Record<string, unknown> | null;
}

interface CurrentUserResponse {
  success: boolean;
  data: SessionUser;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = environment.commonService;

  currentUser = signal<SessionUser | null>(null);

  constructor(private http: HttpClient) {}

  checkSession(): Observable<boolean> {
    return this.http
      .get<CurrentUserResponse>(`${this.apiUrl}/api/auth/me`)
      .pipe(
        map(response => {
          const user = response.data;
          this.currentUser.set(user);
          sessionStorage.setItem('userId', user.id);
          sessionStorage.setItem('userName', user.name);
          sessionStorage.setItem('email', user.email);

          const metadata = user.metadata ?? {};
          sessionStorage.setItem('userMetadata', JSON.stringify(metadata));
          const preferences = (metadata as { preferences?: { timezone?: string } })['preferences'];
          sessionStorage.setItem(
            'userTimezone',
            preferences?.timezone ?? 'Asia/Kolkata'
          );
          return true;
        }),
        catchError(() => {
          this.clearSession();
          return of(false);
        })
      );
  }

  logout(): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/api/auth/logout`, {}).pipe(
      catchError(() => of(null))
    );
  }

  clearSession(): void {
    this.currentUser.set(null);
    sessionStorage.clear();
  }
}

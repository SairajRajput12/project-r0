import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { BehaviorSubject, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthServiceService } from '../../auth/service/auth.service.service';

// 1. State variables kept outside the function so they persist across requests
let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // 2. Inject your auth service
  const authService = inject(AuthServiceService);
  const authToken = sessionStorage.getItem('authToken');

  // 3. Attach token if it exists
  let authReq = req;
  if (authToken) {
    authReq = addTokenHeader(req, authToken);
  }

  // 4. Handle the request and catch 401 errors
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // If it's a 401 and NOT the login route, try refreshing
      if (error.status === 401 && !req.url.includes('/login')) {
        return handle401Error(authReq, next, authService);
      }
      return throwError(() => error);
    })
  );
};

// --- Helper Functions ---

// Adds the Bearer token to the request header
function addTokenHeader(request: HttpRequest<any>, token: string) {
  return request.clone({
    headers: request.headers.set('Authorization', `Bearer ${token}`)
  });
}

function handle401Error(req: HttpRequest<any>, next: HttpHandlerFn, authService: AuthServiceService) {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    return authService.refreshToken().pipe(
      switchMap((response: any) => {
        isRefreshing = false;
        
        const newAccessToken = response.accessToken; 

        sessionStorage.setItem('authToken', newAccessToken);
        refreshTokenSubject.next(newAccessToken);

        return next(addTokenHeader(req, newAccessToken));
      }),
      catchError((error) => {
        isRefreshing = false;
        sessionStorage.removeItem('authToken');
        authService.logout();
        return throwError(() => error);
      })
    );
  } else {
    return refreshTokenSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap(token => {
        return next(addTokenHeader(req, token as string));
      })
    );
  }
}
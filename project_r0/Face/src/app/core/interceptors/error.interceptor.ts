import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { toasterService } from '../services/toaster.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const toast = inject(toasterService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'Something went wrong!';

      switch (error.status) {
        case 0:
          errorMessage = 'No internet connection';
          break;
        case 400:
          errorMessage = error.error?.message || 'Bad request';
          break;
        case 401:
          errorMessage = 'Session expired. Please login again.';
          localStorage.clear();
          router.navigate(['/auth']); // 👈 redirects to your login page
          break;
        case 403:
          errorMessage = 'You do not have permission';
          break;
        case 404:
          errorMessage = 'Resource not found';
          break;
        case 500:
          errorMessage = 'Internal server error';
          break;
        default:
          errorMessage = error.error?.message || errorMessage;
      }

      toast.showError(errorMessage); // 👈 shows toast on UI
      return throwError(() => error);
    })
  );
};
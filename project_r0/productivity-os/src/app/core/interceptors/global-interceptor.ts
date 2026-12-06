import { HttpHandlerFn, HttpRequest } from "@angular/common/http";
// import { inject } from "@angular/core";

// import { AuthService } from "../../shared/services/auth.service";

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {

  const newReq = req.clone({
    withCredentials: true
  });

  return next(newReq);
}
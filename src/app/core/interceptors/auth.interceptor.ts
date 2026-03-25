import { Injectable, inject } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private authService = inject(AuthService);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.authService.getToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json; charset=UTF-8',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return next.handle(req.clone({ setHeaders: headers }));
  }
}

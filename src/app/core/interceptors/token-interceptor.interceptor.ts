import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { JwtService } from '../services/jwt.service';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  constructor(
    private jwtService: JwtService,
    private router: Router,
    private authService: AuthService
  ) { }

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    let headersConfig: any = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    const token = this.jwtService.getToken();

    if (
      !request.url.includes('signup') &&
      !request.url.includes('login') &&
      token
    ) {
      headersConfig = { ...headersConfig, Authorization: `Bearer ${token}` };
    }

    const req = request.clone({ setHeaders: headersConfig });

    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.authService.purgeAuth();
          this.router.navigate(['/auth/login']);
          return throwError(() => 'Unauthorized');
        } else {
          return throwError(error);
        }
      })
    );
  }
}

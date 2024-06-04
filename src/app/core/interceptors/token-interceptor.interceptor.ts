import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { JwtService } from '../services/jwt.service';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  constructor(private jwtService: JwtService) {}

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

    return next.handle(req);
  }
}

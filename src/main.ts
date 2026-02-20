import { enableProdMode, importProvidersFrom, inject } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { environment } from './environments/environment';
import { AppComponent } from './app/app.component';
import { NgChartsModule } from 'ng2-charts';
import { ToastrModule } from 'ngx-toastr';
import { provideAnimations } from '@angular/platform-browser/animations';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  provideRouter,
} from '@angular/router';
import { AuthService } from './app/core/services/auth.service';
import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withFetch,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { TokenInterceptor } from './app/core/interceptors/token-interceptor.interceptor';

export const AuthGuard: CanActivateFn = (
  next: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authService: AuthService = inject(AuthService);
  const router: Router = inject(Router);

  if (authService.isLogined()) {
    return true;
  } else {
    return router.createUrlTree(['/auth/login']);
  }
};

if (environment.production) {
  enableProdMode();
}

bootstrapApplication(AppComponent, {
  providers: [
    importProvidersFrom(
      ToastrModule.forRoot(),
      NgChartsModule
    ),
    provideAnimations(),
    provideHttpClient(withInterceptorsFromDi(), withFetch()),
    { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptor, multi: true },
    provideRouter([
      {
        path: '',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./app/dashboard/dashboard.routes').then(
            (r) => r.DASHBOARD_ROUTES
          ),
      },
      {
        path: 'auth',
        loadChildren: () =>
          import('./app/auth/auth.routes').then((r) => r.AUTH_ROUTES),
      },
    ]),
  ],
}).catch((err: unknown) => console.error(err));

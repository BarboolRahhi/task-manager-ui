import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../shared/components/header/header.component';
import { SidebarComponent } from '../shared/components/sidebar/sidebar.component';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: true,
  imports: [SidebarComponent, HeaderComponent, RouterOutlet],
})
export class DashboardComponent {
  authServide = inject(AuthService);
  router = inject(Router);
  isOpen: boolean = false;

  onToggleHandler() {
    console.log('App');
    this.isOpen = !this.isOpen;
  }

  logoutHandler() {
    console.log('Logout');

    this.authServide.purgeAuth();
    this.router.navigate(['/auth/login']);
  }
}

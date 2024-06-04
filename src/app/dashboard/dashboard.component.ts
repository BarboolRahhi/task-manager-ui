import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../shared/components/header/header.component';
import { SidebarComponent } from '../shared/components/sidebar/sidebar.component';

@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss'],
    standalone: true,
    imports: [
        SidebarComponent,
        HeaderComponent,
        RouterOutlet,
    ],
})
export class DashboardComponent implements OnInit {
  isOpen: boolean = false;
  constructor() {}

  ngOnInit(): void {}

  onToggleHandler() {
    console.log('App');
    this.isOpen = !this.isOpen;
  }
}

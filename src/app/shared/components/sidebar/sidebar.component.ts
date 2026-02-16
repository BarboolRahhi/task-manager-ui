import { Component, Input, OnInit, output } from '@angular/core';
import { RouterLinkActive, RouterLink } from '@angular/router';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  standalone: true,
  imports: [RouterLinkActive, RouterLink, ButtonComponent],
})
export class SidebarComponent implements OnInit {
  @Input()
  isOpen: boolean = false;

  onLogoutClick = output<void>();

  constructor() {}

  ngOnInit(): void {}

  onLogout() {
    this.onLogoutClick.emit();
  }
}

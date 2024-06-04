import { Component, Input, OnInit } from '@angular/core';
import { RouterLinkActive, RouterLink } from '@angular/router';

@Component({
    selector: 'app-sidebar',
    templateUrl: './sidebar.component.html',
    styleUrls: ['./sidebar.component.scss'],
    standalone: true,
    imports: [RouterLinkActive, RouterLink],
})
export class SidebarComponent implements OnInit {
  @Input()
  isOpen: boolean = false;

  constructor() {}

  ngOnInit(): void {}
}

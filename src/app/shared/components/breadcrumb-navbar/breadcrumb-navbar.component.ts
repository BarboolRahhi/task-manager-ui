import { Component, Input, inject } from '@angular/core';

import { RouterLink } from '@angular/router';
import { BreadcrumbService } from 'src/app/core/services/breadcrumb.service';

@Component({
  selector: 'rb-breadcrumb-navbar',
  imports: [RouterLink],
  template: `
    <div class="row">
      <div class="col col-md-6">
        <h4 class="text-secondary">{{ title }}</h4>
      </div>
      <div class="col col-md-6 d-flex justify-content-end subtitle-font-size">
        <nav aria-label="breadcrumb">
          <ol class="breadcrumb">
            @for (item of breadcrumbItems(); track item) {
              <li
                class="breadcrumb-item"
                [class.active]="!item.isActive"
                >
                @if (item.isActive) {
                  <a
                    class="text-decoration-none text-primary"
                    [routerLink]="item.link"
                    >
                    {{ item.name }}
                  </a>
                }
                @if (!item.isActive) {
                  {{ item.name }}
                }
              </li>
            }
          </ol>
        </nav>
      </div>
    </div>
    `,
  styleUrls: ['./breadcrumb-navbar.component.scss']
})
export class BreadcrumbNavbarComponent {
  @Input()
  title: string = '';

  breadcrumbService = inject(BreadcrumbService);
  breadcrumbItems = this.breadcrumbService.breadcrumbs;
}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProjectRoutingModule } from './project-routing.module';
import { ProjectListComponent } from './project-list/project-list.component';
import { ProjectDetailsComponent } from './project-details/project-details.component';

import { NgChartsModule } from 'ng2-charts';
import { BreadcrumbNavbarComponent } from 'src/app/shared/components/breadcrumb-navbar/breadcrumb-navbar.component';

@NgModule({
    imports: [
    CommonModule,
    ProjectRoutingModule,
    NgChartsModule,
    BreadcrumbNavbarComponent,
    ProjectListComponent, ProjectDetailsComponent,
],
})
export class ProjectModule {}

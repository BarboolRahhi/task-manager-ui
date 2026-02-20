import { Routes } from '@angular/router';
import { ProjectDetailsComponent } from './project-details/project-details.component';
import { ProjectListComponent } from './project-list/project-list.component';

export const PROJECT_ROUTES: Routes = [
  { path: '', component: ProjectListComponent },
  {
    path: ':projectKey',
    component: ProjectDetailsComponent,
    data: { breadcrumb: 'Project Details' },
  },
];

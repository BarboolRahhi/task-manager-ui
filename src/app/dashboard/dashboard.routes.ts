import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard.component';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    component: DashboardComponent,
    data: { breadcrumb: 'Board' },
    children: [
      {
        path: 'project',
        data: { breadcrumb: 'Projects' },
        loadChildren: () =>
          import('../project/project.routes').then((r) => r.PROJECT_ROUTES),
      },
      {
        path: 'task',
        loadChildren: () =>
          import('../task/task.routes').then((r) => r.TASK_ROUTES),
      },
    ],
  },
];

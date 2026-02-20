import { Routes } from '@angular/router';
import { TaskBoardComponent } from './task-board/task-board.component';
export const TASK_ROUTES: Routes = [
  {
    path: '',
    component: TaskBoardComponent,
    data: { breadcrumb: 'Tasks' },
  },
];

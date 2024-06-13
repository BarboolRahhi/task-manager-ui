import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
  CdkDropListGroup,
  CdkDropList,
  CdkDrag,
  CdkDragPlaceholder,
} from '@angular/cdk/drag-drop';
import {
  Component,
  DestroyRef,
  OnInit,
  computed,
  effect,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BreadcrumbItem } from '../../shared/components/breadcrumb-navbar/breadcrumb-item';
import { TaskService } from '../../core/services/task.service';
import { Status, Task } from '../../core/models/task';
import { NgClass, DatePipe } from '@angular/common';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { BreadcrumbNavbarComponent } from '../../shared/components/breadcrumb-navbar/breadcrumb-navbar.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-task-board',
  templateUrl: './task-board.component.html',
  styleUrls: ['./task-board.component.scss'],
  standalone: true,
  imports: [
    BreadcrumbNavbarComponent,
    ButtonComponent,
    NgClass,
    CdkDropListGroup,
    CdkDropList,
    CdkDrag,
    CdkDragPlaceholder,
    DatePipe,
  ],
})
export class TaskBoardComponent implements OnInit {
  #toastrService = inject(ToastrService);
  #taskService = inject(TaskService);
  #destroyRef = inject(DestroyRef);
  protected readonly breadcrumbItems: BreadcrumbItem[] = [
    {
      name: 'Board',
      link: '/',
      isActive: true,
    },
    {
      name: 'Tasks',
      isActive: false,
    },
  ];
  constructor() {
    effect(() => {
      console.log('Task change');
      console.log(this.taskState());
    });
  }

  taskState = this.#taskService.taskState;
  boardColums = computed(() => this.taskState().appData ?? []);
  loading = computed(() => this.taskState().dataState);

  ngOnInit() {
    this.#taskService.loadTasks(2);
  }

  sortCards(cards: Task[]) {
    const priorityMap: { [key: string]: number } = {
      HIGH: 3,
      MEDIUM: 2,
      LOW: 1,
    };

    return cards.sort((a, b) => {
      const priorityA = priorityMap[a.priority] || 0;
      const priorityB = priorityMap[b.priority] || 0;

      if (priorityA !== priorityB) {
        return priorityB - priorityA; // High priority first
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(); // Latest first
    });
  }

  drop(event: CdkDragDrop<Task[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data ?? [],
        event.previousIndex,
        event.currentIndex
      );
    } else {
      transferArrayItem(
        event.previousContainer.data ?? [],
        event.container.data ?? [],
        event.previousIndex,
        event.currentIndex
      );

      console.log(
        'transfer item: previous container',
        event.previousContainer.id
      );
      console.log('transfer item: moved container', event.container.id);

      const task = event.item.data as Task;

      this.#taskService
        .updateTaskStatus({
          ...task,
          status: event.container.id as Status,
        })
        .pipe(takeUntilDestroyed(this.#destroyRef))
        .subscribe(
          (task) => {
            // this.#taskService.updateState(
            //   event.previousContainer.id,
            //   event.container.id,
            //   task
            // );
            this.#toastrService.success(
              `Task moved to ${task.status} successfully.`
            );
            console.log('Task updated: ', task);
          },
          (error) => {
            this.#toastrService.info(`Task status is not updated. Try again!`);
            transferArrayItem(
              event.container.data ?? [],
              event.previousContainer.data ?? [],
              event.previousIndex,
              event.currentIndex
            );
          }
        );

      // transfer container
      // if (event.container.id === 'todo') {
      //   // check if transfer item has diffrent status
      //   if (task.status !== 'TODO') {
      //     task.status = 'TODO';
      //     this.taskService.updateTaskStatus(task.id!, 'TODO');
      //   }
      // } else if (event.container.id === 'inprogress') {
      //   // check if transfer item has diffrent status
      //   if (task.status !== 'IN_PROGRESS') {
      //     task.status = 'IN_PROGRESS';
      //     this.taskService.updateTaskStatus(task.id!, 'IN_PROGRESS');
      //   }
      // } else if (event.container.id === 'done') {
      //   // check if transfer item has diffrent status
      //   if (task.status !== 'DONE') {
      //     task.status = 'DONE';
      //     this.taskService.updateTaskStatus(task.id!, 'DONE');
      //   }
      // }
    }
  }

  onAllHandler() {
    throw new Error('Method not implemented.');
  }
  onFinishedHandler() {
    throw new Error('Method not implemented.');
  }
  onOngoingHandler() {
    throw new Error('Method not implemented.');
  }

  // dropItemProgress(event: CdkDragDrop<Task>) {
  //   console.log('dropItemProgress', event);
  // }

  // dropItemTodo(event: CdkDragDrop<Task>) {
  //   console.log('dropItemTodo', event);
  // }
}

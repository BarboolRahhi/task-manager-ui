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
  signal,
  untracked
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ProjectStore } from '../../core/store/project.store';
import { TaskService } from '../../core/services/task.service';
import { Status, Task } from '../../core/models/task';
import { Project } from '../../core/models/project';
import { DataState } from '../../core/models/data-state';
import { NgClass, NgStyle, DatePipe } from '@angular/common';
import { filter } from 'rxjs/operators';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { BreadcrumbNavbarComponent } from '../../shared/components/breadcrumb-navbar/breadcrumb-navbar.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-task-board',
  templateUrl: './task-board.component.html',
  styleUrls: ['./task-board.component.scss'],
  imports: [
    BreadcrumbNavbarComponent,
    ButtonComponent,
    NgClass,
    NgStyle,
    CdkDropListGroup,
    CdkDropList,
    CdkDrag,
    CdkDragPlaceholder,
    DatePipe,
  ]
})
export class TaskBoardComponent implements OnInit {
  #toastrService = inject(ToastrService);
  #taskService = inject(TaskService);
  #destroyRef = inject(DestroyRef);
  #projectStore = inject(ProjectStore);

  protected readonly breadcrumbItems: any[] = [];

  // Expose store to template
  projects = this.#projectStore.appData;
  projectLoadState = this.#projectStore.dataState;

  // Selected project state
  selectedProjectId = signal<number | undefined>(undefined);

  constructor() {
    effect(() => {
      console.log('Task change');
      console.log(this.taskState());
    });

    // Handle initial project load
    toObservable(this.projects)
      .pipe(
        filter((projects: readonly Project[]) => projects.length > 0 && !this.selectedProjectId()),
        takeUntilDestroyed()
      )
      .subscribe((projects: readonly Project[]) => {
        // Auto-select first project exclusively on initial load
        const firstProject = projects[0];
        if (firstProject && firstProject.id) {
          this.selectedProjectId.set(firstProject.id);
          this.loadProjectTasks(firstProject.id);
        }
      });
  }

  taskState = this.#taskService.taskState;
  boardColums = computed(() => this.taskState().appData ?? []);
  loading = computed(() => this.taskState().dataState);

  ngOnInit() {
    this.#projectStore.loadProjects();
  }

  onProjectChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    const projectId = target.value ? Number(target.value) : undefined;
    this.selectedProjectId.set(projectId);

    if (projectId) {
      this.loadProjectTasks(projectId);
    } else {
      this.#taskService.taskState.set({
        dataState: DataState.LOADED_STATE,
        appData: []
      });
    }
  }

  private loadProjectTasks(projectId: number) {
    const allProjects = untracked(this.projects);
    const selectedProject = allProjects.find((p: any) => p.id === projectId);
    if (selectedProject?.taskDetails?.columnCounts) {
      this.#taskService.loadTasks(projectId, selectedProject.taskDetails.columnCounts);
    }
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

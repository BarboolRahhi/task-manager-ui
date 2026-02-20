import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import TASKS from '../../tasks-mock';
import { of, BehaviorSubject } from 'rxjs';
import { Task, Status, TaskPage } from '../models/task';
import { map } from 'rxjs/operators';
import { BoardColumn } from '../models/BoardColumn';
import { BoardColumnTaskCount } from '../models/tast-details';
import { config } from 'src/app/shared/Utils/constant';
import { AppState } from '../models/app-state';
import { DataState } from '../models/data-state';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private taskSubject = new BehaviorSubject<Task[]>([]);
  tasks$ = this.taskSubject.asObservable();

  taskState = signal<AppState<BoardColumn<Task>[]>>({
    dataState: DataState.LOADING_STATE,
    appData: [],
  });

  constructor(private http: HttpClient) { }

  updateState(prevId: string, newId: string, task: Task) {
    // const data = this.taskState().appData?.map((boards) => {
    //   if (boards.id === prevId) {
    //     boards.data = boards.data.filter((_task) => _task.id !== task.id);
    //   }
    //   return boards;
    // });
    // this.taskState.update((state) => {
    //   return { ...state };
    // });
  }

  updateTaskStatus(task: Task) {
    return this.http.put<Task>(`${config.baseUrl}/tasks/${task.id}`, task);
  }

  loadTasks(projectId: number, columns: BoardColumnTaskCount[]) {
    this.taskState.set({ ...this.taskState(), dataState: DataState.LOADING_STATE });
    this.tasksByProjectId(projectId)
      .pipe(
        map((taskPage) => {
          return taskPage.data.reduce((acc, task) => {
            acc[task.status] = acc[task.status] || [];
            acc[task.status].push(task);
            return acc;
          }, {} as { [key: string]: Task[] });
        })
      )
      .subscribe({
        next: (result) => {
          this.taskState.set({
            dataState: DataState.LOADED_STATE,
            appData: this.buildBoardData(result, columns),
          });
        },
        error: (err) => {
          this.taskState.set({ ...this.taskState(), dataState: DataState.ERROR_STATE });
        }
      });
  }

  buildBoardData(taskData: { [key: string]: Task[] } = {}, columns: BoardColumnTaskCount[] = []): BoardColumn<Task>[] {
    if (!columns || columns.length === 0) {
      return [];
    }

    return columns.map(col => ({
      id: col.boardColumnKey,
      name: col.boardColumnName,
      color: col.color,
      data: taskData[col.boardColumnKey] ?? [],
    }));
  }

  getTasks() {
    this.taskSubject.next(TASKS);
    return of(TASKS);
  }

  tasksByProjectId(projectId: number) {
    return this.http.get<TaskPage>(
      config.baseUrl + `/tasks?projectId=${projectId}`
    );
  }
}

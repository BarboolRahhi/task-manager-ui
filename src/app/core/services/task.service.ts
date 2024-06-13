import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import TASKS from '../../tasks-mock';
import { of, BehaviorSubject } from 'rxjs';
import { Task, Status, TaskPage } from '../models/task';
import { map } from 'rxjs/operators';
import { BoardColumn } from '../models/BoardColumn';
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
    dataState: DataState.LOADED_STATE,
    appData: this.buildBoardData(),
  });

  constructor(private http: HttpClient) {}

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

  loadTasks(projectId: number) {
    this.tasksByProjectId(projectId)
      .pipe(
        map((taskPage) => {
          return taskPage.data.reduce((acc, task) => {
            acc[task.status] = acc[task.status] || [];
            acc[task.status].push(task);
            return acc;
          }, {} as { [key: string]: Task[] });
        })
        // map((board) => {
        //   return Object.keys(board).map((key) => {
        //     return {
        //       id: key,
        //       name: key,
        //       data: board[key],
        //       itemCount: board[key].length,
        //     } as BoardColumn<Task>;
        //   });
        // })
      )
      .subscribe((result) => {
        this.taskState.set({
          dataState: DataState.LOADED_STATE,
          appData: this.buildBoardData(result),
        });
      });
  }

  buildBoardData(data: { [key: string]: Task[] } = {}): BoardColumn<Task>[] {
    return [
      {
        id: 'TODO',
        name: 'TODO',
        data: data['TODO'] ?? [],
      },
      {
        id: 'IN_PROGRESS',
        name: 'IN PROGRESS',
        data: data['IN_PROGRESS'] ?? [],
      },
      {
        id: 'DONE',
        name: 'DONE',
        data: data['DONE'] ?? [],
      },
    ];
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

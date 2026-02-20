import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AppState } from '../models/app-state';
import { DataState } from '../models/data-state';
import {
  CreateProjectRequest,
  Project,
  ProjectKeySuggestionResponse,
  ProjectBoardColumnConfigRequest,
} from '../models/project';

export enum ProjectAction {
  FETCH = 'FETCH_PROJECT',
  ADD = 'ADD_PROJECT',
  EDIT = 'EDIT_PROJECT',
  FILTER_ONGOING = 'FILTER_ONGOING',
  FILTER_FINISHED = 'FILTER_FINISHED',
  FILTER_ALL = 'FILTER_ALL',
}

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  readonly BASE_URL = 'http://localhost:8080/api/project';

  constructor(private http: HttpClient) { }

  getProjectByKey$ = (key: string) => this.http.get<Project>(`${this.BASE_URL}/${key}`);

  fetchProjects$ = () => this.http.get<Project[]>(this.BASE_URL);

  saveProject$ = (project: CreateProjectRequest) =>
    this.http.post<Project>(this.BASE_URL, project);

  updateProject$ = (project: Project) =>
    this.http.put<Project>(`${this.BASE_URL}/${project.id}`, project);

  updateProjectColumns$ = (projectId: number, configs: ProjectBoardColumnConfigRequest[]) =>
    this.http.put<Project>(`${this.BASE_URL}/${projectId}/columns`, configs);

  suggestProjectKey = (name: string) =>
    this.http.get<ProjectKeySuggestionResponse>(`${this.BASE_URL}/suggest-key`, {
      params: { name },
    });
}

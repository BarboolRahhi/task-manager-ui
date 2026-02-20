import { patchState, signalStore, withMethods, withState, withComputed } from '@ngrx/signals';
import { computed, inject } from '@angular/core';
import { CreateProjectRequest, Project } from '../models/project';
import { DataState } from '../models/data-state';
import { ProjectService } from '../services/project.service';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { ProjectAction } from '../services/project.service';

export interface ProjectState {
    appData: Project[];
    dataState: DataState;
    filter: ProjectAction;
}

const initialState: ProjectState = {
    appData: [],
    dataState: DataState.LOADING_STATE,
    filter: ProjectAction.FILTER_ALL
};

export const ProjectStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withComputed(({ appData, filter }) => ({
        filteredProjects: computed(() => {
            const projects = appData();
            const currentFilter = filter();
            if (currentFilter === ProjectAction.FILTER_ONGOING) {
                return projects.filter(p => !p.completed);
            } else if (currentFilter === ProjectAction.FILTER_FINISHED) {
                console.log('finished');

                return projects.filter(p => p.completed);
            }
            return projects;
        })
    })),
    withMethods((store, projectService = inject(ProjectService)) => ({
        loadProjects: rxMethod<void>(
            pipe(
                tap(() => patchState(store, { dataState: DataState.LOADING_STATE })),
                switchMap(() => projectService.fetchProjects$().pipe(
                    tap({
                        next: (projects) => patchState(store, { appData: projects, dataState: DataState.LOADED_STATE }),
                        error: (err) => {
                            console.error(err);
                            patchState(store, { dataState: DataState.ERROR_STATE })
                        }
                    })
                ))
            )
        ),
        addProject: rxMethod<CreateProjectRequest>(
            pipe(
                switchMap((project) => projectService.saveProject$(project).pipe(
                    tap((newProject) => {
                        patchState(store, (state) => ({
                            appData: [newProject, ...state.appData],
                            dataState: DataState.SAVED_STATE
                        }));
                    })
                ))
            )
        ),
        updateProject: rxMethod<Project>(
            pipe(
                switchMap((project) => projectService.updateProject$(project).pipe(
                    tap((updatedProject) => {
                        patchState(store, (state) => ({
                            appData: state.appData.map(p => p.id === updatedProject.id ? { ...updatedProject, taskDetails: p.taskDetails } : p),
                            dataState: DataState.SAVED_STATE
                        }));
                    })
                ))
            )
        ),
        filterProjects: (filter: ProjectAction) => {
            patchState(store, { filter });
        }
    }))
);

import { computed, inject } from '@angular/core';
import {
    signalStore,
    withState,
    withComputed,
    withMethods,
    patchState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, of } from 'rxjs';
import { switchMap, tap, map, catchError } from 'rxjs/operators';
import { Project, ProjectBoardColumnConfigRequest } from 'src/app/core/models/project';
import { BoardColumnResponse, BoardColumnService } from 'src/app/core/services/board-column.service';
import { ProjectService } from 'src/app/core/services/project.service';
import { ToastrService } from 'ngx-toastr';
import { ChartData } from 'chart.js';

type ProjectDetailsState = {
    project: Project | null;
    defaultBoardColumns: BoardColumnResponse[];
    boardColumnConfigs: ProjectBoardColumnConfigRequest[];
    isLoading: boolean;
    isSaving: boolean;
};

const initialState: ProjectDetailsState = {
    project: null,
    defaultBoardColumns: [],
    boardColumnConfigs: [],
    isLoading: false,
    isSaving: false,
};

export const ProjectDetailsStore = signalStore(
    withState(initialState),
    withComputed(({ project }) => ({
        doughnutChartData: computed(() => {
            const proj = project();
            const taskdetails = proj?.taskDetails;

            if (taskdetails?.columnCounts) {
                const sortedColumns = [...taskdetails.columnCounts].sort((a, b) => a.order - b.order);
                return {
                    labels: sortedColumns.map((col) => col.boardColumnName),
                    datasets: [{
                        data: sortedColumns.map((col) => col.taskCount),
                        backgroundColor: sortedColumns.map((col) => col.color)
                    }]
                } as ChartData<'doughnut'>;
            }

            return {
                labels: [],
                datasets: [{ data: [], backgroundColor: [] }]
            } as ChartData<'doughnut'>;
        }),
    })),
    withMethods(
        (
            store,
            projectService = inject(ProjectService),
            boardColumnService = inject(BoardColumnService),
            toastr = inject(ToastrService)
        ) => ({
            updateColumnConfig(index: number, field: keyof ProjectBoardColumnConfigRequest, value: any) {
                patchState(store, (state) => {
                    const updated = [...state.boardColumnConfigs];
                    updated[index] = { ...updated[index], [field]: value };
                    return { boardColumnConfigs: updated };
                });
            },

            addColumnConfig() {
                patchState(store, (state) => ({
                    boardColumnConfigs: [
                        ...state.boardColumnConfigs,
                        {
                            customName: 'New Column',
                            customColor: '#6c757d',
                            customOrder: state.boardColumnConfigs.length,
                            excluded: false,
                            default: false
                        }
                    ]
                }));
            },

            removeColumnConfig(index: number) {
                patchState(store, (state) => ({
                    boardColumnConfigs: state.boardColumnConfigs.filter((_, i) => i !== index)
                }));
            },

            syncConfigs() {
                const proj = store.project();
                const defaultCols = store.defaultBoardColumns();

                if (!proj || defaultCols.length === 0) return;

                if (proj.boardColumnConfigs && proj.boardColumnConfigs.length > 0) {
                    const configs: ProjectBoardColumnConfigRequest[] = proj.boardColumnConfigs.map((col: any) => ({
                        boardColumnId: col.boardColumnId,
                        customName: col.customName,
                        customColor: col.customColor,
                        customOrder: col.customOrder,
                        excluded: col.excluded,
                        default: col.default || defaultCols.some((c: any) => c.id === col.boardColumnId)
                    }));
                    patchState(store, { boardColumnConfigs: configs });
                } else {
                    // Initialize with default columns if they don't have custom ones yet
                    const initialConfigs: ProjectBoardColumnConfigRequest[] = defaultCols.map((col: any) => ({
                        boardColumnId: col.id,
                        customName: col.name,
                        customColor: col.color,
                        customOrder: col.order,
                        excluded: false,
                        default: true
                    }));
                    patchState(store, { boardColumnConfigs: initialConfigs });
                }
            },

            loadDefaultBoardColumns: rxMethod<void>(
                pipe(
                    switchMap(() => {
                        return boardColumnService.getBoardColumns().pipe(
                            tap((columns: BoardColumnResponse[]) => {
                                patchState(store, { defaultBoardColumns: columns });
                            }),
                            catchError(() => {
                                toastr.error('Failed to load default columns');
                                return of([]);
                            })
                        );
                    })
                )
            ),

            loadProject: rxMethod<string>(
                pipe(
                    tap(() => patchState(store, { isLoading: true })),
                    switchMap((projectKey: string) => {
                        return projectService.getProjectByKey$(projectKey).pipe(
                            tap((project: Project) => {
                                patchState(store, { project, isLoading: false });
                            }),
                            catchError(() => {
                                toastr.error('Failed to load project details');
                                patchState(store, { isLoading: false });
                                return of(null);
                            })
                        );
                    })
                )
            ),

            saveColumnConfig: rxMethod<void>(
                pipe(
                    tap(() => patchState(store, { isSaving: true })),
                    switchMap(() => {
                        const proj = store.project();
                        if (!proj || !proj.id) {
                            patchState(store, { isSaving: false });
                            return of(null);
                        }
                        return projectService.updateProjectColumns$(proj.id, store.boardColumnConfigs()).pipe(
                            tap(() => {
                                toastr.success('Column configuration updated successfully');
                                patchState(store, { isSaving: false });
                            }),
                            catchError(() => {
                                toastr.error('Failed to update columns');
                                patchState(store, { isSaving: false });
                                return of(null);
                            })
                        );
                    })
                )
            ),
        })
    )
);

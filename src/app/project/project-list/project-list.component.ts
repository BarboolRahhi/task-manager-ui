import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, viewChild } from '@angular/core';
import {
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, startWith, catchError } from 'rxjs/operators';
import { AppState } from 'src/app/core/models/app-state';
import { DataState } from 'src/app/core/models/data-state';
import { Project } from 'src/app/core/models/project';
import {
  ProjectAction,
  ProjectService,
} from 'src/app/core/services/project.service';
import { MenuItem } from 'src/app/shared/Utils/menu-item';
import { BreadcrumbItem } from 'src/app/shared/components/breadcrumb-navbar/breadcrumb-item';
import { BreadcrumbNavbarComponent } from 'src/app/shared/components/breadcrumb-navbar/breadcrumb-navbar.component';
import { ButtonComponent } from 'src/app/shared/components/button/button.component';
import { FormFieldComponent } from 'src/app/shared/components/form-field/form-field.component';
import { ProjectItemComponent } from 'src/app/shared/components/project-item/project-item.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { RbButtonDirective } from 'src/app/shared/directive/rb-button.directive';

@Component({
  selector: 'app-project-list',
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss'],
  standalone: true,
  imports: [
    BreadcrumbNavbarComponent,
    ButtonComponent,
    ProjectItemComponent,
    ReactiveFormsModule,
    FormFieldComponent,
    AsyncPipe,
    ModalComponent,
    RbButtonDirective,
  ],
})
export class ProjectListComponent implements OnInit {
  readonly breadcrumbItems: BreadcrumbItem[] = [
    {
      name: 'Board',
      link: '/',
      isActive: true,
    },
    {
      name: 'Projects',
      isActive: false,
    },
  ];
  appData$!: Observable<AppState<Project[]>>;
  readonly DATA_STATE = DataState;

  private editingSubject = new BehaviorSubject<boolean>(false);
  isEditing$ = this.editingSubject.asObservable();

  private savingSubject = new BehaviorSubject<boolean>(false);
  isSaving$ = this.savingSubject.asObservable();

  projectForm: UntypedFormGroup;

  modalComponent = viewChild(ModalComponent);

  constructor(
    private projectService: ProjectService,
    private fb: UntypedFormBuilder,
    private toastr: ToastrService,
    private router: Router
  ) {
    this.projectForm = this.fb.group({
      id: [''],
      name: ['', Validators.required],
      description: ['', Validators.required],
      startDate: ['', Validators.required],
      dueDate: [''],
      isCompleted: [{ value: false, disabled: true }],
    });
  }

  ngOnInit(): void {
    this.appData$ = this.projectService.fetchProjects$().pipe(
      map((response) =>
        this.projectService.dispatchAction(response, ProjectAction.FETCH)
      ),
      startWith({
        dataState: DataState.LOADING_STATE,
      }),
      catchError((error: HttpErrorResponse) => {
        //this.router.navigateByUrl('/login');
        return of({} as AppState<Project[]>);
      })
    );
  }

  onSubmitHandle() {
    this.savingSubject.next(true);
    console.log(this.projectForm.value);

    if (this.editingSubject.value) {
      this.appData$ = this.projectService
        .updateProject$(this.projectForm.value)
        .pipe(
          map((response) => {
            this.resetModal();
            this.toastr.success('Updated Successfully');
            return this.projectService.dispatchAction(
              response,
              ProjectAction.EDIT
            );
          })
        );
    } else {
      this.appData$ = this.projectService
        .saveProject$(this.projectForm.value)
        .pipe(
          map((response) => {
            this.resetModal();
            this.toastr.success('Saved Successfully');
            return this.projectService.dispatchAction(
              response,
              ProjectAction.ADD
            );
          })
        );
    }
  }

  openModal() {
    this.modalComponent()?.open();
  }

  resetModal() {
    document.getElementById('closeModal')?.click();
    this.editingSubject.next(false);
    this.savingSubject.next(false);
    this.projectForm.reset();
  }

  onItemClick(id?: number) {
    this.router.navigate(['project', id]);
  }

  onMenuItemClick(action: MenuItem, project: Project) {
    switch (action) {
      case MenuItem.EDIT:
        this.editProject(project);
        break;
      case MenuItem.DELETE:
        break;
      default:
        break;
    }
  }

  editProject(project: Project) {
    this.editingSubject.next(true);
    this.projectForm.controls['isCompleted'].enable();
    this.projectForm.setValue({
      id: project.id,
      name: project.name,
      description: project.description,
      startDate: project.startDate,
      dueDate: project.dueDate,
      isCompleted: project.isCompleted,
    });
  }

  onCloseModal() {
    this.editingSubject.next(false);
    this.projectForm.reset();
    this.modalComponent()?.close();
    console.log('modal close');
  }

  onOngoingHandler() {
    this.appData$ = this.projectService.filter$(ProjectAction.FILTER_ONGOING);
  }

  onFinishedHandler() {
    this.appData$ = this.projectService.filter$(ProjectAction.FILTER_FINISHED);
  }

  onAllHandler() {
    this.appData$ = this.projectService.filter$(ProjectAction.FILTER_ALL);
  }
}

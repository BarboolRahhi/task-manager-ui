import { Component, OnInit, viewChild, inject, signal, computed, effect } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { form, FormField, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { of } from 'rxjs';
import { DataState } from 'src/app/core/models/data-state';
import { Project } from 'src/app/core/models/project';
import {
  ProjectAction,
  ProjectService,
} from 'src/app/core/services/project.service';
import { ProjectStore } from 'src/app/core/store/project.store';
import { MenuItem } from 'src/app/shared/Utils/menu-item';
import { BreadcrumbNavbarComponent } from 'src/app/shared/components/breadcrumb-navbar/breadcrumb-navbar.component';
import { ButtonComponent } from 'src/app/shared/components/button/button.component';
import { FormFieldComponent } from 'src/app/shared/components/form-field/form-field.component';
import { ProjectItemComponent } from 'src/app/shared/components/project-item/project-item.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { RbButtonDirective } from 'src/app/shared/directive/rb-button.directive';
import { CreateProjectRequest, ProjectBoardColumnConfigRequest } from 'src/app/core/models/project';
import { debounceSignal } from 'src/app/shared/Utils/signal-utils';
import { BoardColumnService } from 'src/app/core/services/board-column.service';

@Component({
  selector: 'app-project-list',
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss'],
  standalone: true,
  imports: [
    BreadcrumbNavbarComponent,
    ButtonComponent,
    ProjectItemComponent,
    FormField,
    FormFieldComponent,
    ModalComponent,
    RbButtonDirective,
  ],
  providers: [ProjectStore]
})
export class ProjectListComponent implements OnInit {


  readonly DATA_STATE = DataState;

  readonly store = inject(ProjectStore);

  // Form Model and Definition
  projectModel = signal({
    name: '',
    projectKey: '',
    description: '',
    startDate: '',
    dueDate: '',
    isCompleted: false
  });

  projectForm = form(this.projectModel, (project) => {
    required(project.name);
    required(project.projectKey);
    required(project.description);
    required(project.startDate);
  });

  id = signal<number | undefined>(undefined);
  searchText = debounceSignal(this.projectForm.name().value, 400);

  isEditing = computed(() => !!this.id());
  isSaving = signal(false);


  modalComponent = viewChild(ModalComponent);

  suggestedKeyResource = rxResource({
    params: this.searchText,
    stream: (loader) => {
      const name = loader.params;
      if (this.isEditing() || !name) return of(undefined);
      return this.projectService.suggestProjectKey(name);
    }
  });

  constructor(
    private toastr: ToastrService,
    private router: Router,
    private projectService: ProjectService,
    private boardColumnService: BoardColumnService
  ) {
    effect(() => {
      const response = this.suggestedKeyResource.value();
      if (response?.suggestedKey) {
        this.projectModel.update(m => ({ ...m, projectKey: response.suggestedKey }));
      }
    });
  }

  ngOnInit(): void {
    this.store.loadProjects();
  }

  onSubmitHandle() {
    this.isSaving.set(true);

    const formValue = this.projectModel();
    const payload: any = { ...formValue };


    if (this.id()) {
      payload.id = this.id();
    }

    if (payload.startDate) payload.startDate = new Date(payload.startDate);
    if (payload.dueDate) payload.dueDate = new Date(payload.dueDate);

    if (payload.dueDate) payload.dueDate = new Date(payload.dueDate);

    if (this.isEditing()) {
      this.store.updateProject(payload as Project);
      this.resetModal();
      this.toastr.success('Updated Successfully');
    } else {
      this.store.addProject(payload as CreateProjectRequest);
      this.resetModal();
      this.toastr.success('Saved Successfully');
    }
  }

  openModal() {
    this.modalComponent()?.open();
  }

  resetModal() {
    this.modalComponent()?.close();
    this.isSaving.set(false);

    // Reset Model
    this.id.set(undefined);
    this.projectForm().reset({
      name: '',
      projectKey: '',
      description: '',
      startDate: '',
      dueDate: '',
      isCompleted: false
    });
  }

  onItemClick(projectKey?: string) {
    this.router.navigate(['project', projectKey]);
  }

  onMenuItemClick(action: MenuItem, project: Project) {
    switch (action) {
      case MenuItem.EDIT:
        this.editProject(project);
        break;
      case MenuItem.DELETE:
        console.log('delete');
        break;
      default:
        break;
    }
  }

  editProject(project: Project) {
    this.modalComponent()?.open();

    this.id.set(project.id);
    this.projectModel.set({
      name: project.name,
      projectKey: project.projectKey,
      description: project.description,
      // Input[type=date] needs string YYYY-MM-DD. 
      // We cast to any because CreateProjectRequest expects Date, but we are binding to input.
      startDate: this.formatDate(project.startDate) as any,
      dueDate: this.formatDate(project.dueDate) as any,
      isCompleted: project.completed || false
    });
  }

  openNewProjectModal() {
    this.resetModal();
    this.modalComponent()?.open();
  }

  private formatDate(date: Date | string | undefined): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  onCloseModal() {
    this.resetModal();
    this.modalComponent()?.close();
    console.log('modal close');
  }

  onOngoingHandler() {
    this.store.filterProjects(ProjectAction.FILTER_ONGOING);
  }

  onFinishedHandler() {
    this.store.filterProjects(ProjectAction.FILTER_FINISHED);
  }

  onAllHandler() {
    this.store.filterProjects(ProjectAction.FILTER_ALL);
  }
}

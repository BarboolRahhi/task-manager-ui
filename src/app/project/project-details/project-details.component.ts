import { Component, inject, effect } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgClass, DatePipe, CommonModule } from '@angular/common';
import { BreadcrumbNavbarComponent } from 'src/app/shared/components/breadcrumb-navbar/breadcrumb-navbar.component';
import { NgChartsModule } from 'ng2-charts';
import { FormFieldComponent } from 'src/app/shared/components/form-field/form-field.component';
import { ProjectBoardColumnConfigRequest } from 'src/app/core/models/project';
import { ChartType } from 'chart.js';
import { ProjectDetailsStore } from './project-details.store';

@Component({
  selector: 'app-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
  standalone: true,
  imports: [BreadcrumbNavbarComponent, NgClass, DatePipe, NgChartsModule, CommonModule, FormFieldComponent],
  providers: [ProjectDetailsStore],
})
export class ProjectDetailsComponent {
  store = inject(ProjectDetailsStore);

  // Expose store signals to template to avoid breaking HTML bindings
  project = this.store.project;
  defaultBoardColumns = this.store.defaultBoardColumns;
  boardColumnConfigs = this.store.boardColumnConfigs;
  isSaving = this.store.isSaving;
  doughnutChartData = this.store.doughnutChartData;

  public doughnutChartType: ChartType = 'doughnut';

  constructor(private route: ActivatedRoute) {
    // 1. Kickstart loading global defaults
    this.store.loadDefaultBoardColumns();

    // 2. Fetch the project using the route payload
    this.route.params.subscribe((params) => {
      const projectKey = params['projectKey'];
      if (projectKey) {
        this.store.loadProject(projectKey);
      }
    });

    // 3. React to changes and sync if both pieces of required data are loaded
    effect(() => {
      const proj = this.store.project();
      const defaultCols = this.store.defaultBoardColumns();
      if (proj && defaultCols.length > 0) {
        this.store.syncConfigs();
      }
    });
  }

  updateColumnConfig(index: number, field: keyof ProjectBoardColumnConfigRequest, value: any) {
    this.store.updateColumnConfig(index, field, value);
  }

  addColumnConfig() {
    this.store.addColumnConfig();
  }

  removeColumnConfig(index: number) {
    this.store.removeColumnConfig(index);
  }

  saveColumnConfig() {
    this.store.saveColumnConfig();
  }
}

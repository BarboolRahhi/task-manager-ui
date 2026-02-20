import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Project } from 'src/app/core/models/project';
import { MenuItem } from '../../Utils/menu-item';
import { NgClass, SlicePipe } from '@angular/common';

import { BoardColumnTaskCount } from 'src/app/core/models/tast-details';

@Component({
  selector: 'app-project-item',
  templateUrl: './project-item.component.html',
  styleUrls: ['./project-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgClass,
    SlicePipe,
  ]
})
export class ProjectItemComponent implements OnInit {
  readonly MENU_ITEM = MenuItem;

  @Input()
  project!: Project;

  @Output()
  onMenuItemClick: EventEmitter<MenuItem> = new EventEmitter();

  @Output()
  onClick: EventEmitter<void> = new EventEmitter();

  constructor() { }

  get sortedColumnCounts(): BoardColumnTaskCount[] {
    if (!this.project?.taskDetails?.columnCounts) {
      return [];
    }
    return [...this.project.taskDetails.columnCounts].sort((a, b) => a.order - b.order);
  }

  ngOnInit(): void { }
}

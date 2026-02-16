import { ChangeDetectionStrategy, Component } from '@angular/core';

declare var bootstrap: any;

@Component({
  selector: 'rb-modal',
  standalone: true,
  imports: [],
  template: `
    <div
      class="modal fade"
      id="rb-modal"
      tabindex="-1"
      aria-labelledby="projectModalLabel"
      aria-modal="true"
      data-bs-backdrop="static"
      data-bs-keyboard="false"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <ng-content select="[modal-header]"></ng-content>
          </div>
          <div class="modal-body">
            <ng-content select="[modal-body]"></ng-content>
          </div>
          <div class="modal-footer">
            <ng-content select="[modal-footer]"></ng-content>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    .modal-content {
      border-radius: 0.6rem;
      border: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalComponent {
  modal: any;
  open() {
    this.modal = new bootstrap.Modal(document.getElementById('rb-modal')!);
    this.modal.show();
  }

  close() {
    if (this.modal) {
      this.modal.hide();
    }
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnInit,
  computed,
  contentChild,
  effect,
} from '@angular/core';

@Component({
  selector: 'app-form-field',
  templateUrl: './form-field.component.html',
  styleUrls: ['./form-field.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [],
})
export class FormFieldComponent implements OnInit {
  @Input()
  label: string = '';

  @Input()
  required: boolean = false;

  inputEle = contentChild<ElementRef<HTMLInputElement>>('input');

  id = computed(() => this.inputEle()?.nativeElement.id);

  ngOnInit(): void {}
}

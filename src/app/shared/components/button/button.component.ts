import {
  Component,
  Input,
  OnInit,
  ChangeDetectionStrategy,
  computed,
  input,
  signal,
  output,
  ElementRef,
  Renderer2,
} from '@angular/core';
import { ClassValue, clsx } from 'clsx';
import { ButtonVariants, bootstrapButtonVariants } from '../../Utils/constant';

type ButtonType = 'button' | 'submit';

@Component({
  selector: 'rb-button',
  template: `
    <button
      [type]="type"
      [class]="_computedClass()"
      [disabled]="disabled || loading"
      (click)="onClickHandler()"
    >
      @if (loading) {
      <span
        class="spinner-border spinner-border-sm"
        role="status"
        aria-hidden="true"
      ></span>
      }
      <span class="visually-hidden">Loading...</span>
      <div class="d-flex justify-content-center align-items-center">
        @if (!loading) {
        <ng-content></ng-content>
        }
      </div>
    </button>
  `,
  styles: `
    .full {
      width: 100%;
    }
    .shadow-primary {
      box-shadow: 0 2px 6px 0 rgb(0 82 204 / 50%);
    }

    .shadow-secondary {
      box-shadow: 0 2px 6px 0 rgb(37 56 88 / 50%);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [],
})
export class ButtonComponent implements OnInit {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  private readonly _settableClass = signal<ClassValue>('');
  private readonly _variant = signal<ButtonVariants['variant']>('primary');
  private readonly _size = signal<ButtonVariants['size'] | undefined>(
    undefined
  );
  private readonly isButtonGroup = signal(false);

  @Input()
  set variant(variant: ButtonVariants['variant']) {
    this._variant.set(variant);
  }

  @Input()
  set size(size: ButtonVariants['size'] | undefined) {
    this._size.set(size);
  }

  @Input()
  type: ButtonType = 'button';

  @Input()
  loading: boolean | null = false;

  @Input()
  disabled: boolean = false;

  onClick = output<void>();

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnInit(): void {
    this.checkIfInButtonGroup();
  }

  onClickHandler() {
    this.onClick.emit();
  }

  protected _computedClass = computed(() =>
    clsx(
      bootstrapButtonVariants({ variant: this._variant(), size: this._size() }),
      this._settableClass(),
      this.userClass(),
      `shadow-${this._variant()}`,
      this.isButtonGroup() ? 'remove-radius' : ''
    )
  );

  setClass(value: ClassValue) {
    this._settableClass.set(value);
  }

  private checkIfInButtonGroup() {
    const parent = this.el.nativeElement.parentElement as HTMLElement;
    if (parent && parent.classList.contains('btn-group')) {
      this.isButtonGroup.set(true);
    }
  }
}

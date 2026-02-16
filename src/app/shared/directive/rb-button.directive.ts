import { input, signal, computed, Input, Directive } from '@angular/core';
import { cva, VariantProps } from 'class-variance-authority';
import { clsx } from 'clsx';
import { ClassValue } from 'clsx';
import { bootstrapButtonVariants, ButtonVariants } from '../Utils/constant';

@Directive({
  selector: '[rbButton]',
  standalone: true,
  host: {
    '[class]': '_computedClass()',
  },
})
export class RbButtonDirective {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  private readonly _settableClass = signal<ClassValue>('');

  protected _computedClass = computed(() =>
    clsx(
      bootstrapButtonVariants({ variant: this._variant(), size: this._size() }),
      this._settableClass(),
      this.userClass()
    )
  );

  setClass(value: ClassValue) {
    this._settableClass.set(value);
  }

  private readonly _variant = signal<ButtonVariants['variant']>('primary');

  @Input()
  set variant(variant: ButtonVariants['variant']) {
    this._variant.set(variant);
  }

  private readonly _size = signal<ButtonVariants['size'] | undefined>(
    undefined
  );

  @Input()
  set size(size: ButtonVariants['size'] | undefined) {
    this._size.set(size);
  }
}

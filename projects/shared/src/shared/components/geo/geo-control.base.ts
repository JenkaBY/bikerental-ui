import {
  AfterContentInit,
  ChangeDetectorRef,
  DestroyRef,
  Directive,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatFormFieldControl } from '@angular/material/form-field';
import { Labels } from '../../constant/labels';
import { FormErrorMessages } from '../../validators/form-error-messages';

@Directive()
export abstract class GeoControlBase<T, P = T> implements ControlValueAccessor, AfterContentInit {
  protected readonly labels = Labels;
  protected readonly errors = FormErrorMessages;

  readonly step = input('');
  readonly picked = output<P>();

  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fieldControl = viewChild(MatFormFieldControl);

  protected readonly value = signal<T | null>(null);
  protected readonly disabled = signal(false);
  protected readonly matcher: ErrorStateMatcher = { isErrorState: () => this.invalid() };

  private onChange: (value: T | null) => void = () => void 0;
  protected onTouched: () => void = () => void 0;

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  ngAfterContentInit(): void {
    this.ngControl?.control?.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.refreshErrorState();
      this.cdr.markForCheck();
    });
  }

  writeValue(value: T | null): void {
    this.value.set(value ?? null);
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  protected commit(value: T | null): void {
    this.value.set(value);
    this.onChange(value);
  }

  protected hasError(code: string): boolean {
    return !!this.ngControl?.hasError(code);
  }

  protected serverError(): string | null {
    return this.ngControl?.getError('server') ?? null;
  }

  private refreshErrorState(): void {
    const field: unknown = this.fieldControl();
    if (field && typeof field === 'object' && 'updateErrorState' in field) {
      (field as { updateErrorState(): void }).updateErrorState();
    }
  }

  private invalid(): boolean {
    return !!this.ngControl?.invalid && !!this.ngControl.touched;
  }
}

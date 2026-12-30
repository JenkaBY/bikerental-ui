import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormErrorMessages, Labels } from '@bikerental/shared';
import type { RegistrationAccountGroup } from './registration-form';

@Component({
  selector: 'app-registration-account-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './registration-account-section.component.html',
})
export class RegistrationAccountSectionComponent implements OnInit {
  readonly group = input.required<RegistrationAccountGroup>();
  readonly onBehalf = input(false);

  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  protected readonly Labels = Labels;
  protected readonly errors = FormErrorMessages;

  ngOnInit(): void {
    this.group()
      .events.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());
  }
}

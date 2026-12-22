import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Labels, type ManagedUser, ManagedUserStore } from '@bikerental/shared';

@Component({
  selector: 'app-point-contact-user-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatAutocompleteModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  template: `
    @if (open()) {
      <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
        <mat-label>{{ labels.PointFillFromUsersSearch }}</mat-label>
        <mat-icon matPrefix>search</mat-icon>
        <input
          #search
          matInput
          [matAutocomplete]="auto"
          (input)="query.set(search.value)"
          (keydown.escape)="close()"
        />
        <button
          mat-icon-button
          matSuffix
          type="button"
          (click)="close()"
          [attr.aria-label]="labels.Close"
        >
          <mat-icon>close</mat-icon>
        </button>
        <mat-autocomplete #auto="matAutocomplete" (optionSelected)="choose($event)">
          @for (user of matches(); track user.id) {
            <mat-option [value]="user">
              <span>{{ user.displayName || user.username }}</span>
              <span class="text-xs text-slate-500 ml-2">
                {{ user.phone ?? '' }} {{ user.email }}
              </span>
            </mat-option>
          } @empty {
            <mat-option disabled>{{ labels.PointFillFromUsersEmpty }}</mat-option>
          }
        </mat-autocomplete>
      </mat-form-field>
    } @else {
      <button mat-stroked-button type="button" (click)="openPicker()">
        <mat-icon>person_search</mat-icon>
        <span>{{ labels.PointFillFromUsers }}</span>
      </button>
    }
  `,
})
export class PointContactUserPickerComponent {
  protected readonly labels = Labels;
  private readonly store = inject(ManagedUserStore);
  private readonly destroyRef = inject(DestroyRef);

  readonly picked = output<ManagedUser>();

  protected readonly open = signal(false);
  protected readonly query = signal('');
  protected readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.store
      .users()
      .filter((u) => u.status === 'ACTIVE' && (u.phone || u.email))
      .filter((u) =>
        [u.displayName, u.username, u.phone ?? '', u.email].some((v) =>
          v.toLowerCase().includes(q),
        ),
      );
  });

  protected openPicker(): void {
    this.query.set('');
    this.open.set(true);
    if (!this.store.users().length && !this.store.loading()) {
      this.store.load().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
    }
  }

  protected close(): void {
    this.open.set(false);
  }

  protected choose(event: MatAutocompleteSelectedEvent): void {
    this.picked.emit(event.option.value as ManagedUser);
    this.close();
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AnalyticsRebuildDetailsStore, Labels, PageHeaderComponent } from '@bikerental/shared';
import { RebuildStatusBadgeComponent } from './rebuild-status-badge.component';
import { RebuildResultComponent } from './rebuild-result.component';
import { RebuildComparisonComponent } from './rebuild-comparison.component';

@Component({
  selector: 'app-rebuild-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AnalyticsRebuildDetailsStore],
  imports: [
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    PageHeaderComponent,
    RebuildStatusBadgeComponent,
    RebuildResultComponent,
    RebuildComparisonComponent,
  ],
  templateUrl: './rebuild-details.component.html',
})
export class RebuildDetailsComponent {
  readonly slug = input.required<string>();
  readonly rebuildId = input.required<string>();

  protected readonly Labels = Labels;
  protected readonly store = inject(AnalyticsRebuildDetailsStore);
  protected readonly differencesFound = computed(
    () => this.store.rebuild()?.differencesFound === true,
  );

  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      const slug = this.slug();
      const rebuildId = this.rebuildId();
      untracked(() => this.store.load(slug, rebuildId));
    });
  }

  protected reload(): void {
    this.store.load(this.slug(), this.rebuildId());
  }

  protected back(): void {
    void this.router.navigate(['/clients', this.slug()]);
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  ApiErrorParser,
  ErrorMessageResolver,
  Labels,
  limitDimensionLabel,
  NotificationService,
  UsageRecountDetailsStore,
  UsageRecountsStore,
} from '@bikerental/shared';
import { RecountStatusBadgeComponent } from '../recounts/recount-status-badge.component';

@Component({
  selector: 'app-client-usage-recount',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [UsageRecountsStore, UsageRecountDetailsStore],
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    RecountStatusBadgeComponent,
  ],
  templateUrl: './client-usage-recount.component.html',
})
export class ClientUsageRecountComponent {
  readonly slug = input.required<string>();
  readonly refreshing = input(false);
  readonly refresh = output<void>();

  protected readonly Labels = Labels;
  protected readonly dimensionLabel = limitDimensionLabel;
  protected readonly starter = inject(UsageRecountsStore);
  protected readonly run = inject(UsageRecountDetailsStore);
  protected readonly recountId = signal<string | null>(null);
  protected readonly outcomes = computed(
    () => this.run.recount()?.outcomes.filter((o) => o.clientSlug === this.slug()) ?? [],
  );
  protected readonly failed = computed(() => this.outcomes().filter((o) => o.status === 'FAILED'));
  protected readonly countedAt = computed(() => {
    const times = this.outcomes().flatMap((o) => (o.countedAt ? [o.countedAt.getTime()] : []));
    return times.length ? new Date(Math.max(...times)) : null;
  });

  private readonly notifications = inject(NotificationService);
  private readonly resolver = inject(ErrorMessageResolver);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    let refreshedFor: string | null = null;
    effect(() => {
      const recount = this.run.recount();
      if (!recount || this.run.running() || recount.recountId === refreshedFor) return;
      refreshedFor = recount.recountId;
      untracked(() => this.refresh.emit());
    });
  }

  protected start(): void {
    this.starter
      .start([this.slug()])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (started) => {
          this.notifications.success(Labels.UsageRecountStarted);
          this.recountId.set(started.recountId);
          this.run.load(started.recountId);
        },
        error: (err: unknown) =>
          this.notifications.error(this.resolver.resolve(ApiErrorParser.parse(err))),
      });
  }

  protected onRefresh(): void {
    const id = this.recountId();
    if (id) this.run.load(id);
    this.refresh.emit();
  }
}

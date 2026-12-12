import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import type { ComponentType } from '@angular/cdk/portal';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  ClientRestoreRunsStore,
  Labels,
  NotificationService,
  PageHeaderComponent,
  restoreStepText,
} from '@bikerental/shared';
import type { RestoreRun, RestoreStep } from '@bikerental/shared';
import { RestoreRunStatusBadgeComponent } from './restore-run-status-badge.component';
import { RestoreRunStepsComponent } from './restore-run-steps.component';
import { RestoreStartDialogComponent } from './restore-start-dialog.component';
import type { RestoreStartDialogData } from './restore-start-dialog.component';
import { RestoreStepDialogComponent } from './restore-step-dialog.component';
import type { RestoreStepDialogData } from './restore-step-dialog.component';
import { RestoreFinishDialogComponent } from './restore-finish-dialog.component';
import type { RestoreFinishDialogData } from './restore-finish-dialog.component';

@Component({
  selector: 'app-restore-runbook',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatExpansionModule,
    MatIconModule,
    MatProgressBarModule,
    PageHeaderComponent,
    RestoreRunStatusBadgeComponent,
    RestoreRunStepsComponent,
  ],
  providers: [ClientRestoreRunsStore],
  templateUrl: './restore-runbook.component.html',
})
export class RestoreRunbookComponent {
  readonly slug = input.required<string>();

  protected readonly Labels = Labels;
  protected readonly store = inject(ClientRestoreRunsStore);

  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  constructor() {
    effect(() => {
      const slug = this.slug();
      untracked(() => this.store.load(slug));
    });
  }

  protected back(): void {
    void this.router.navigate(['clients', this.slug()]);
  }

  protected copied(): void {
    this.notifications.success(Labels.RestoreStepCommandCopied);
  }

  protected start(): void {
    this.open<RestoreStartDialogComponent, RestoreStartDialogData>(RestoreStartDialogComponent, {
      slug: this.slug(),
      store: this.store,
    });
  }

  protected complete(run: RestoreRun, step: RestoreStep): void {
    this.open<RestoreStepDialogComponent, RestoreStepDialogData>(RestoreStepDialogComponent, {
      slug: this.slug(),
      runId: run.id,
      step,
      title: restoreStepText(step.titleCode, step.title, this.slug()),
      store: this.store,
    });
  }

  protected finish(run: RestoreRun): void {
    this.open<RestoreFinishDialogComponent, RestoreFinishDialogData>(RestoreFinishDialogComponent, {
      slug: this.slug(),
      runId: run.id,
      store: this.store,
    });
  }

  private open<C, D>(component: ComponentType<C>, data: D): void {
    this.dialog.open<C, D, RestoreRun>(component, { data, width: '40rem' });
  }
}

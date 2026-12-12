import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { isRestoreStepDone, Labels, nextRestoreStep, restoreStepText } from '@bikerental/shared';
import type { RestoreRun, RestoreStep, RestoreStepKey } from '@bikerental/shared';

interface StepView {
  readonly step: RestoreStep;
  readonly position: number;
  readonly title: string;
  readonly instruction: string;
  readonly done: boolean;
  readonly next: boolean;
  readonly fragment: string | null;
}

const PLATFORM_FRAGMENTS: Partial<Record<RestoreStepKey, string>> = {
  SAFETY_EXPORT: 'exports',
  REBUILD_ANALYTICS: 'rebuilds',
};

@Component({
  selector: 'app-restore-run-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink, ClipboardModule, MatButtonModule, MatIconModule],
  templateUrl: './restore-run-steps.component.html',
})
export class RestoreRunStepsComponent {
  readonly run = input.required<RestoreRun>();
  readonly slug = input.required<string>();
  readonly actionable = input(false);
  readonly disabled = input(false);
  readonly complete = output<RestoreStep>();
  readonly copied = output<void>();

  protected readonly Labels = Labels;
  protected readonly steps = computed<StepView[]>(() => {
    const run = this.run();
    const next = nextRestoreStep(run);
    return run.steps.map((step, i) => ({
      step,
      position: i + 1,
      title: restoreStepText(step.titleCode, step.title, this.slug()),
      instruction: restoreStepText(step.instructionCode, step.instruction, this.slug()),
      done: isRestoreStepDone(step),
      next: step.key === next?.key,
      fragment: PLATFORM_FRAGMENTS[step.key] ?? null,
    }));
  });
}

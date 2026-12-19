import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CatalogStatusBanner } from '../../../core/models/catalog-file.model';
import { Labels } from '../../constant/labels';

const STYLES = {
  error: { icon: 'error', border: 'border-red-600', text: 'text-red-700' },
  warn: { icon: 'warning', border: 'border-amber-600', text: 'text-amber-700' },
  success: { icon: 'check_circle', border: 'border-green-600', text: 'text-green-700' },
  info: { icon: 'info', border: 'border-slate-500', text: 'text-slate-700' },
} as const;

@Component({
  selector: 'app-catalog-import-status-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  host: { tabindex: '-1', class: 'block outline-none' },
  template: `
    @if (status(); as s) {
      <div
        class="flex items-center gap-3 rounded border-l-4 bg-slate-50 p-3"
        [class]="style().border"
        [attr.role]="s.severity === 'error' ? 'alert' : 'status'"
      >
        <mat-icon [class]="style().text">{{ style().icon }}</mat-icon>
        <span class="flex-1 text-sm text-slate-800">{{ s.text }}</span>
        @if (s.retryable) {
          <button mat-stroked-button type="button" (click)="retry.emit()">
            {{ Labels.ImpexTryAgain }}
          </button>
        }
        @if (s.dismissible) {
          <button
            mat-icon-button
            type="button"
            [attr.aria-label]="Labels.ImpexDismiss"
            (click)="dismiss.emit()"
          >
            <mat-icon>close</mat-icon>
          </button>
        }
      </div>
    }
  `,
})
export class CatalogImportStatusBannerComponent {
  readonly status = input<CatalogStatusBanner | null>(null);

  readonly retry = output<void>();
  readonly dismiss = output<void>();

  protected readonly Labels = Labels;
  protected readonly style = computed(() => STYLES[this.status()?.severity ?? 'info']);
}

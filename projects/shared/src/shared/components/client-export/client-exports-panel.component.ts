import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { ApiErrorParser } from '../../../core/errors/api-error.parser';
import { ErrorMessageResolver } from '../../../core/errors/error-message.resolver';
import { NotificationService } from '../../../core/errors/notification.service';
import { isClientExportPending } from '../../../core/models/client-export.model';
import { ClientExportsStore } from '../../../core/state/client-exports.store';
import { Labels } from '../../constant/labels';
import { FileSizePipe } from '../../pipes/file-size.pipe';
import { ClientExportStatusBadgeComponent } from './client-export-status-badge.component';
import { LocalTimestampPipe } from '../../pipes/local-timestamp.pipe';

const BASE_COLUMNS = ['requestedAt', 'status', 'readyAt', 'expiresAt', 'size', 'download'];

@Component({
  selector: 'app-client-exports-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ClientExportsStore],
  imports: [
    LocalTimestampPipe,
    FileSizePipe,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTableModule,
    ClientExportStatusBadgeComponent,
  ],
  templateUrl: './client-exports-panel.component.html',
  styles: `
    :host {
      display: block;
      --mat-table-header-container-height: 36px;
    }
  `,
})
export class ClientExportsPanelComponent {
  readonly slug = input<string | null>(null);

  protected readonly Labels = Labels;
  protected readonly store = inject(ClientExportsStore);
  protected readonly displayedColumns = computed(() =>
    this.slug() === null
      ? BASE_COLUMNS
      : [...BASE_COLUMNS.slice(0, 2), 'requestedBy', ...BASE_COLUMNS.slice(2)],
  );
  protected readonly hasPending = computed(() =>
    this.store.rows().some((r) => isClientExportPending(r.export.status)),
  );

  private readonly destroyRef = inject(DestroyRef);
  private readonly notifications = inject(NotificationService);
  private readonly resolver = inject(ErrorMessageResolver);

  constructor() {
    effect(() => {
      const slug = this.slug();
      untracked(() => this.store.load(slug));
    });
  }

  protected requestExport(): void {
    this.store
      .request()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (started) => {
          if (started.alreadyRequested) {
            this.notifications.info(Labels.ClientExportAlreadyRequested);
          } else {
            this.notifications.success(Labels.ClientExportRequested);
          }
          this.store.reload();
        },
        error: (err: unknown) => {
          this.notifications.error(this.resolver.resolve(ApiErrorParser.parse(err)));
        },
      });
  }
}

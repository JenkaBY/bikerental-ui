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
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ApiErrorParser } from '../../../core/errors/api-error.parser';
import { ErrorCode } from '../../../core/errors/error-code';
import { ErrorMessageResolver } from '../../../core/errors/error-message.resolver';
import { NotificationService } from '../../../core/errors/notification.service';
import { StoredFileDownloadStore } from '../../../core/state/stored-file-download.store';
import { Labels } from '../../constant/labels';
import { FileSizePipe } from '../../pipes/file-size.pipe';
import { LocalTimestampPipe } from '../../pipes/local-timestamp.pipe';

const LINK_ERROR_CODES: ReadonlySet<string> = new Set([
  ErrorCode.STORAGE_LINK_INVALID,
  ErrorCode.STORAGE_LINK_EXPIRED,
  ErrorCode.STORAGE_FILE_GONE,
]);

@Component({
  selector: 'app-file-download-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [StoredFileDownloadStore],
  imports: [
    LocalTimestampPipe,
    FileSizePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  host: { class: 'flex h-full items-start justify-center p-8' },
  templateUrl: './file-download-page.component.html',
})
export class FileDownloadPageComponent {
  readonly token = input.required<string>();

  protected readonly Labels = Labels;
  protected readonly store = inject(StoredFileDownloadStore);
  protected readonly errorMessage = computed(() => {
    const error = this.store.error();
    return error ? this.resolver.resolve(error) : null;
  });
  protected readonly linkUnusable = computed(() => {
    const code = this.store.error()?.code;
    return !!code && LINK_ERROR_CODES.has(code);
  });

  private readonly destroyRef = inject(DestroyRef);
  private readonly notifications = inject(NotificationService);
  private readonly resolver = inject(ErrorMessageResolver);

  constructor() {
    effect(() => {
      const token = this.token();
      untracked(() => this.store.load(token));
    });
  }

  protected download(): void {
    this.store
      .download()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: (err: unknown) => {
          const apiError = ApiErrorParser.parse(err);
          this.notifications.error(this.resolver.resolve(apiError));
          if (apiError.code && LINK_ERROR_CODES.has(apiError.code)) this.store.reload();
        },
      });
  }
}

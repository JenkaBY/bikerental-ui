import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  LOCALE_ID,
  output,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Labels } from '../../constant/labels';
import { FileSizePipe, formatFileSize } from '../../pipes/file-size.pipe';

@Component({
  selector: 'app-catalog-file-dropzone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, FileSizePipe],
  template: `
    <div
      class="flex flex-wrap items-center gap-3 rounded-lg border-2 border-dashed p-4"
      [class.border-slate-300]="!dragOver()"
      [class.border-indigo-500]="dragOver()"
      [class.bg-indigo-50]="dragOver()"
      (dragover)="onDragOver($event)"
      (dragleave)="dragOver.set(false)"
      (drop)="onDrop($event)"
    >
      <input
        #picker
        type="file"
        accept=".xlsx"
        class="hidden"
        tabindex="-1"
        (change)="onPicked(picker)"
      />
      <mat-icon class="text-slate-500">description</mat-icon>
      @if (file(); as f) {
        <span class="font-medium text-slate-800 break-all">{{ f.name }}</span>
        <span class="text-sm text-slate-500">{{ f.size | fileSize }}</span>
        <span class="flex-1"></span>
        <button mat-stroked-button type="button" [disabled]="disabled()" (click)="picker.click()">
          {{ Labels.ImpexReplaceFile }}
        </button>
        <button
          mat-icon-button
          type="button"
          [disabled]="disabled()"
          [attr.aria-label]="Labels.ImpexRemoveFile"
          (click)="fileChange.emit(null)"
        >
          <mat-icon>close</mat-icon>
        </button>
      } @else {
        <span class="text-slate-700">{{ Labels.ImpexDropHint }}</span>
        <button
          mat-flat-button
          color="primary"
          type="button"
          [disabled]="disabled()"
          aria-describedby="catalog-file-size-hint"
          (click)="picker.click()"
        >
          <mat-icon>upload_file</mat-icon>
          {{ Labels.ImpexChooseFile }}
        </button>
        <span id="catalog-file-size-hint" class="text-sm text-slate-500">{{ sizeHint() }}</span>
      }
    </div>
  `,
})
export class CatalogFileDropzoneComponent {
  readonly file = input<File | null>(null);
  readonly maxBytes = input.required<number>();
  readonly disabled = input(false);

  readonly fileChange = output<File | null>();

  protected readonly Labels = Labels;
  protected readonly dragOver = signal(false);
  private readonly locale = inject(LOCALE_ID);

  protected sizeHint(): string {
    return Labels.impexSizeLimit(formatFileSize(this.maxBytes(), this.locale));
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.disabled()) this.dragOver.set(true);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
    const dropped = event.dataTransfer?.files.item(0);
    if (dropped && !this.disabled()) this.fileChange.emit(dropped);
  }

  protected onPicked(input: HTMLInputElement): void {
    const picked = input.files?.item(0);
    input.value = '';
    if (picked) this.fileChange.emit(picked);
  }
}

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

export const PAGE_SIZE_OPTIONS = [10, 20, 50];

@Component({
  selector: 'app-paginator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatPaginatorModule],
  template: `
    <mat-paginator
      [length]="length()"
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [pageSizeOptions]="pageSizeOptions"
      (page)="page.emit($event)"
      showFirstLastButtons
    />
  `,
})
export class PaginatorComponent {
  readonly length = input.required<number>();
  readonly pageIndex = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly page = output<PageEvent>();

  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;
}

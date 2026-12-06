import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  formatUsage,
  isOverLimit,
  Labels,
  limitDimensionLabel,
  UsageStore,
} from '@bikerental/shared';
import type { UsageItem } from '@bikerental/shared';

@Component({
  selector: 'app-usage-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [UsageStore],
  imports: [MatButtonModule, MatCardModule, MatProgressBarModule],
  templateUrl: './usage-page.component.html',
})
export class UsagePageComponent implements OnInit {
  protected readonly Labels = Labels;
  protected readonly store = inject(UsageStore);
  protected readonly dimensionLabel = limitDimensionLabel;
  protected readonly formatUsage = formatUsage;
  protected readonly isOverLimit = isOverLimit;

  ngOnInit(): void {
    this.store.load();
  }

  protected percent(item: UsageItem): number {
    if (item.limit === null) return 0;
    if (item.limit === 0) return item.usage > 0 ? 100 : 0;
    return Math.min(100, (item.usage / item.limit) * 100);
  }
}

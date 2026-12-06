import { booleanAttribute, ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

export interface SegmentTab {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-segmented-tabs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  template: `
    <nav role="tablist" class="flex gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
      @for (tab of tabs(); track tab.id) {
        @if (linkMode()) {
          <a
            role="tab"
            class="flex-1 flex items-center justify-center gap-1 py-2 px-3 text-sm font-medium text-slate-600 rounded-md whitespace-nowrap transition-colors hover:bg-white/70 hover:text-slate-900"
            [routerLink]="tab.id"
            routerLinkActive="!bg-white !text-indigo-700 shadow-sm ring-1 ring-slate-200"
            [routerLinkActiveOptions]="{ exact: exact() }"
            [attr.aria-label]="iconOnly() ? tab.label : null"
            [attr.title]="iconOnly() ? tab.label : null"
          >
            @if (tab.icon) {
              <mat-icon class="!text-lg !w-5 !h-5 !leading-5">{{ tab.icon }}</mat-icon>
            }
            @if (!iconOnly()) {
              {{ tab.label }}
            }
          </a>
        } @else {
          <button
            role="tab"
            type="button"
            class="flex-1 flex items-center justify-center gap-1 py-2 px-3 text-sm font-medium rounded-md whitespace-nowrap transition-colors hover:text-slate-900 disabled:text-slate-300 disabled:cursor-not-allowed"
            [class.bg-white]="tab.id === activeId()"
            [class.text-indigo-700]="tab.id === activeId()"
            [class.shadow-sm]="tab.id === activeId()"
            [class.ring-1]="tab.id === activeId()"
            [class.ring-slate-200]="tab.id === activeId()"
            [class.text-slate-600]="tab.id !== activeId()"
            [disabled]="tab.disabled"
            [attr.aria-selected]="tab.id === activeId()"
            [attr.aria-label]="iconOnly() ? tab.label : null"
            [attr.title]="iconOnly() ? tab.label : null"
            (click)="tabSelect.emit(tab.id)"
          >
            @if (tab.icon) {
              <mat-icon class="!text-lg !w-5 !h-5 !leading-5">{{ tab.icon }}</mat-icon>
            }
            @if (!iconOnly()) {
              {{ tab.label }}
            }
          </button>
        }
      }
    </nav>
  `,
})
export class SegmentedTabsComponent {
  readonly tabs = input.required<SegmentTab[]>();
  readonly activeId = input<string>();
  readonly linkMode = input(false, { transform: booleanAttribute });
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly exact = input(false, { transform: booleanAttribute });

  readonly tabSelect = output<string>();
}

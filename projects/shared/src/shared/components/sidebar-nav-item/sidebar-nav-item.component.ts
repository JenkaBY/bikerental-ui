import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavItem } from './nav-item.model';

@Component({
  selector: 'app-sidebar-nav-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatListModule, MatIconModule, RouterLink, RouterLinkActive],
  template: `
    <a
      mat-list-item
      [routerLink]="item().route"
      routerLinkActive="active-nav-item"
      class="w-full flex items-center gap-1 px-3 rounded-md hover:bg-slate-100! focus:outline-none focus:ring-2 focus:ring-indigo-200"
    >
      <mat-icon matListItemIcon class="text-slate-600 !text-lg !w-5 !h-5 !leading-5 !mr-2">{{
        item().icon
      }}</mat-icon>
      <span matListItemTitle class="text-[13px] font-medium text-slate-800">{{
        item().label
      }}</span>
    </a>
  `,
  styles: `
    :host {
      display: block;
      --mat-list-list-item-one-line-container-height: 36px;
      --mat-list-list-item-leading-icon-start-space: 12px;
      --mat-list-list-item-leading-icon-end-space: 8px;
    }
    a.mat-mdc-list-item {
      height: 36px !important;
      min-height: 36px;
      padding-top: 0;
      padding-bottom: 0;
    }
  `,
})
export class SidebarNavItemComponent {
  item = input.required<NavItem>();
}

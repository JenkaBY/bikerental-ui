import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import {
  APP_BRAND,
  AppToolbarComponent,
  AuthService,
  BottomNavComponent,
  CurrentPointStore,
  HealthIndicatorComponent,
  Labels,
  NavItem,
  OperatingScopeStore,
  PointSwitcherComponent,
  ProfileMenuComponent,
  UserStore,
} from '@bikerental/shared';
import { PointSwitchRefreshService } from '../core/point-switch-refresh.service';
import { isFullScreenRoute } from './full-screen-route';

const NAV_ITEMS: NavItem[] = [
  { label: $localize`Rentals`, route: 'rentals', icon: 'directions_bike' },
  { label: $localize`New Rental`, route: 'rentals/new', icon: 'add_circle' },
  { label: $localize`Return`, route: 'return', icon: 'qr_code_scanner' },
  { label: Labels.OperatorNavCash, route: 'cash', icon: 'point_of_sale' },
];

@Component({
  selector: 'app-operator-layout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    MatIconModule,
    AppToolbarComponent,
    BottomNavComponent,
    HealthIndicatorComponent,
    PointSwitcherComponent,
    ProfileMenuComponent,
  ],
  host: { class: 'flex flex-col h-screen max-w-[480px] mx-auto' },
  template: `
    <app-toolbar [title]="title" [subtitle]="clientName()" [showToggle]="false">
      @if (scopeStore.notEstablished()) {
        <span toolbarCenter class="flex items-center gap-1 text-sm font-medium" role="status">
          <mat-icon class="!text-base !w-4 !h-4">location_off</mat-icon>
          {{ labels.NoWorkingPoint }}
        </span>
      } @else {
        <app-point-switcher
          toolbarCenter
          [points]="pointStore.points()"
          [current]="pointStore.current()"
          [disabled]="!pointStore.canSwitch()"
          (pointSelect)="onPointSelect($event)"
        />
      }
      <app-health-indicator />
      <app-profile-menu (logout)="onLogout()" />
    </app-toolbar>

    <main class="flex-1 overflow-y-auto px-4 pb-4 pt-0 [-webkit-overflow-scrolling:touch]">
      @for (key of [pointSwitchRefresh.epoch()]; track key) {
        <router-outlet></router-outlet>
      }
    </main>

    @if (!hideBottomNav()) {
      <app-bottom-nav [items]="navItems" />
    }
  `,
})
export class OperatorLayoutComponent {
  protected navItems = NAV_ITEMS;
  protected brand = inject(APP_BRAND);
  protected title = this.brand;
  protected readonly labels = Labels;
  private readonly userStore = inject(UserStore);
  protected readonly clientName = computed(
    () => this.userStore.currentUser()?.client?.displayName ?? null,
  );
  protected readonly pointStore = inject(CurrentPointStore);
  protected readonly scopeStore = inject(OperatingScopeStore);
  private readonly auth = inject(AuthService);
  protected readonly pointSwitchRefresh = inject(PointSwitchRefreshService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  protected readonly hideBottomNav = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => isFullScreenRoute(this.router.routerState.snapshot.root)),
    ),
    { initialValue: isFullScreenRoute(this.router.routerState.snapshot.root) },
  );

  protected onPointSelect(slug: string) {
    this.pointStore
      .select(slug)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: () => this.pointSwitchRefresh.refresh(), error: () => undefined });
  }

  protected onLogout() {
    this.auth.logout();
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  LOCALE_ID,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { formatDate } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  ApiErrorParser,
  ClientExportsPanelComponent,
  canSendPasswordLink,
  isTerminalClientStatus,
  ClientRegistryStore,
  ErrorMessageResolver,
  GeoLocationLookupStore,
  Labels,
  NotificationService,
  PageHeaderComponent,
  SegmentedTabsComponent,
  suppressErrorNotification,
} from '@bikerental/shared';
import type { Client, ClientStatusTransition, SegmentTab } from '@bikerental/shared';
import { ClientStatusBadgeComponent } from './client-status-badge.component';
import { ClientFormDialogComponent } from './client-form-dialog.component';
import { ClientChangeHistoryComponent } from './client-change-history.component';
import { ClientFiguresComponent } from './client-figures.component';
import { ClientLimitsComponent } from './client-limits.component';
import { ClientOverviewComponent } from './client-overview.component';
import { ClientPointsComponent } from './client-points.component';
import { ClientNotificationsComponent } from './client-notifications.component';
import { ClientRebuildsComponent } from './client-rebuilds.component';
import type { ClientFormDialogData } from './client-form-dialog.component';
import { ClientStatusActionsComponent } from './client-status-actions.component';
import { ClientStatusDialogComponent } from './client-status-dialog.component';
import type { ClientStatusDialogData } from './client-status-dialog.component';

@Component({
  selector: 'app-client-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    PageHeaderComponent,
    RouterLink,
    SegmentedTabsComponent,
    ClientOverviewComponent,
    ClientPointsComponent,
    ClientStatusBadgeComponent,
    ClientChangeHistoryComponent,
    ClientFiguresComponent,
    ClientLimitsComponent,
    ClientNotificationsComponent,
    ClientRebuildsComponent,
    ClientExportsPanelComponent,
    ClientStatusActionsComponent,
  ],
  templateUrl: './client-details.component.html',
})
export class ClientDetailsComponent {
  readonly slug = input.required<string>();

  protected readonly Labels = Labels;
  protected readonly store = inject(ClientRegistryStore);
  protected readonly lookup = inject(GeoLocationLookupStore);
  protected readonly error = signal<string | null>(null);
  protected readonly canSendPasswordLink = canSendPasswordLink;
  protected readonly isTerminal = isTerminalClientStatus;
  protected readonly notificationsVersion = signal(0);
  protected readonly tabs: SegmentTab[] = [
    { id: 'overview', label: Labels.ClientOverviewTab, icon: 'info' },
    { id: 'figures', label: Labels.ClientFiguresTitle, icon: 'bar_chart' },
    { id: 'limits', label: Labels.ClientLimitsTitle, icon: 'speed' },
    { id: 'points', label: Labels.ClientPointsTitle, icon: 'storefront' },
    { id: 'rebuilds', label: Labels.ClientRebuildsTitle, icon: 'autorenew' },
    { id: 'exports', label: Labels.ClientExportsTitle, icon: 'download' },
    { id: 'history', label: Labels.ClientHistoryTitle, icon: 'history' },
    { id: 'notifications', label: Labels.ClientNotificationsTitle, icon: 'mail' },
  ];
  private readonly route = inject(ActivatedRoute);
  private readonly fragment = toSignal(this.route.fragment, { initialValue: null });
  protected readonly activeTab = computed(() => {
    const fragment = this.fragment();
    return this.tabs.some((t) => t.id === fragment) ? fragment! : 'overview';
  });
  protected readonly client = computed(() => {
    const client = this.store.client();
    return client?.slug === this.slug() ? client : null;
  });

  private readonly resolver = inject(ErrorMessageResolver);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notifications = inject(NotificationService);
  private readonly locale = inject(LOCALE_ID);

  constructor() {
    effect(() => {
      const slug = this.slug();
      untracked(() => this.load(slug));
    });
  }

  protected reload(): void {
    this.load(this.slug());
  }

  protected back(): void {
    void this.router.navigate(['clients']);
  }

  protected selectTab(id: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      fragment: id === 'overview' ? undefined : id,
      replaceUrl: true,
    });
  }

  protected edit(client: Client): void {
    this.dialog.open<ClientFormDialogComponent, ClientFormDialogData, Client>(
      ClientFormDialogComponent,
      { data: { client } },
    );
  }

  protected changeStatus(client: Client, transition: ClientStatusTransition): void {
    this.dialog.open<ClientStatusDialogComponent, ClientStatusDialogData, Client>(
      ClientStatusDialogComponent,
      { data: { client, transition }, width: '32rem' },
    );
  }

  protected sendPasswordLink(client: Client): void {
    this.store
      .sendPasswordLink(client)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((sent) => {
        const until = formatDate(sent.expiresAt, 'dd MMM yyyy HH:mm', this.locale);
        this.notifications.success(Labels.ClientPasswordLinkSent(until));
        this.notificationsVersion.update((v) => v + 1);
      });
  }

  private load(slug: string): void {
    this.error.set(null);
    this.store
      .loadClient(slug, { context: suppressErrorNotification() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (client) => this.lookup.ensure([client.businessGeoLocationId]),
        error: (err: unknown) => this.error.set(this.resolver.resolve(ApiErrorParser.parse(err))),
      });
  }
}

import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { EMPTY, Observable, of } from 'rxjs';
import { catchError, finalize, map, tap } from 'rxjs/operators';
import { HttpContext } from '@angular/common/http';
import { RentalPointsService } from '../api/generated';
import { SKIP_POINT_SCOPE } from '../interceptors/point.interceptor';
import { suppressErrorNotification } from '../errors/http-error-context';
import { PointMapper } from '../mappers';
import type { Point } from '../models';
import { ProfileStore } from './profile.store';
import { TimeZoneStore } from './time-zone.store';
import { UserStore } from './user.store';

const MAX_POINTS = 100;

export const ALWAYS_CHOOSE_MONEY_POINT = new InjectionToken<boolean>('ALWAYS_CHOOSE_MONEY_POINT', {
  providedIn: 'root',
  factory: () => false,
});

@Injectable({ providedIn: 'root' })
export class CurrentPointStore {
  private readonly service = inject(RentalPointsService);
  private readonly userStore = inject(UserStore);
  private readonly profileStore = inject(ProfileStore);
  private readonly timeZones = inject(TimeZoneStore);

  private readonly _points = signal<Point[]>([]);
  private readonly _switching = signal(false);
  private readonly _loaded = signal(false);

  readonly points = computed(() =>
    this._points().filter((point) => point.status !== 'PERMANENTLY_CLOSED'),
  );
  readonly nameBySlug = computed(() => new Map(this._points().map((p) => [p.slug, p.name])));
  readonly currentSlug = computed(() => {
    const slug = this.userStore.workingPointSlug();
    return !this._loaded() || this._points().some((p) => p.slug === slug) ? slug : null;
  });
  readonly current = computed(
    () => this._points().find((p) => p.slug === this.currentSlug()) ?? null,
  );
  readonly canSwitch = computed(() => this.points().length > 1 && !this._switching());

  load(): Observable<void> {
    return this.service
      .searchPoints({ page: 0, size: MAX_POINTS, sort: ['name'] }, undefined, 'body', {
        context: new HttpContext().set(SKIP_POINT_SCOPE, true),
      })
      .pipe(
        map((page) => (page.items ?? []).map(PointMapper.fromResponse)),
        tap((points) => {
          this._points.set(points);
          this.timeZones.setPoints(points);
          this._loaded.set(true);
        }),
        map(() => undefined as void),
      );
  }

  refreshCurrent(): Observable<void> {
    const slug = this.currentSlug();
    if (!slug) return EMPTY;
    return this.service.getPoint(slug, undefined, { context: suppressErrorNotification() }).pipe(
      map(PointMapper.fromResponse),
      tap((fresh) => {
        this._points.update((list) => this.replaceOrAppend(list, fresh));
        this.timeZones.setPoint(fresh);
      }),
      map(() => undefined as void),
      catchError(() => of(undefined as void)),
    );
  }

  private replaceOrAppend(list: Point[], fresh: Point): Point[] {
    return list.some((p) => p.slug === fresh.slug)
      ? list.map((p) => (p.slug === fresh.slug ? fresh : p))
      : [...list, fresh];
  }

  select(slug: string): Observable<void> {
    if (slug === this.currentSlug() || !this.points().some((p) => p.slug === slug)) {
      return EMPTY;
    }
    this._switching.set(true);
    return this.profileStore.saveWorkingPoint(slug).pipe(
      map(() => undefined as void),
      finalize(() => this._switching.set(false)),
    );
  }
}

import { computed, inject, Injectable, signal } from '@angular/core';
import type { Point } from '../models';
import {
  calendarDayInZone,
  startOfDayInZone,
  startOfNextDayInZone,
} from '../../shared/utils/time-zone.util';
import { UserStore } from './user.store';

@Injectable({ providedIn: 'root' })
export class TimeZoneStore {
  private readonly userStore = inject(UserStore);

  private readonly _pointZones = signal<ReadonlyMap<string, string | null>>(new Map());
  private readonly _businessZone = signal<string | null>(null);

  readonly defaultZone = computed(
    () => this._businessZone() ?? this.pointZone(this.userStore.workingPointSlug()),
  );

  setPoints(points: readonly Point[]): void {
    this._pointZones.set(new Map(points.map((p) => [p.slug, p.timeZone])));
  }

  setPoint(point: Point): void {
    this._pointZones.update((zones) => new Map(zones).set(point.slug, point.timeZone));
  }

  setBusinessZone(zone: string): void {
    this._businessZone.set(zone);
  }

  zoneFor(pointSlug?: string | null): string | null {
    return this.pointZone(pointSlug) ?? this.defaultZone();
  }

  calendarDay(instant: Date, pointSlug?: string | null): Date {
    return calendarDayInZone(instant, this.zoneFor(pointSlug));
  }

  startOfDay(day: Date, pointSlug?: string | null): Date {
    return startOfDayInZone(day, this.zoneFor(pointSlug));
  }

  startOfNextDay(day: Date, pointSlug?: string | null): Date {
    return startOfNextDayInZone(day, this.zoneFor(pointSlug));
  }

  private pointZone(slug: string | null | undefined): string | null {
    return slug ? (this._pointZones().get(slug) ?? null) : null;
  }
}

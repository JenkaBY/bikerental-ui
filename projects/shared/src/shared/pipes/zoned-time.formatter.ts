import { inject, Injectable, LOCALE_ID } from '@angular/core';
import { TimeZoneStore } from '../../core/state/time-zone.store';
import { formatInZone } from '../utils/time-zone.util';

const TIMESTAMP_FORMAT = 'short';
const TIME_FORMAT = 'HH:mm';
const DAY_TIME_FORMAT = 'dd.MM HH:mm';
const DAY_FORMAT = 'yyyy-MM-dd';

@Injectable({ providedIn: 'root' })
export class ZonedTimeFormatter {
  private readonly locale = inject(LOCALE_ID);
  private readonly timeZones = inject(TimeZoneStore);

  timestamp(instant: Date, pointSlug?: string | null): string {
    return this.format(instant, TIMESTAMP_FORMAT, pointSlug);
  }

  time(instant: Date, pointSlug?: string | null): string {
    return this.format(instant, TIME_FORMAT, pointSlug);
  }

  timeOrDayTime(instant: Date, pointSlug?: string | null, now: Date = new Date()): string {
    const isToday =
      this.format(instant, DAY_FORMAT, pointSlug) === this.format(now, DAY_FORMAT, pointSlug);
    return this.format(instant, isToday ? TIME_FORMAT : DAY_TIME_FORMAT, pointSlug);
  }

  private format(instant: Date, format: string, pointSlug?: string | null): string {
    return formatInZone(instant, format, this.locale, this.timeZones.zoneFor(pointSlug));
  }
}

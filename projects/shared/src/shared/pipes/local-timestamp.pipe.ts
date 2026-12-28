import { inject, Pipe, PipeTransform } from '@angular/core';
import { ZonedTimeFormatter } from './zoned-time.formatter';

export const LOCAL_TIMESTAMP_EMPTY = '-';

type Instant = Date | string | number | null | undefined;

function render(value: Instant, format: (instant: Date) => string): string {
  if (value === null || value === undefined || value === '') return LOCAL_TIMESTAMP_EMPTY;
  try {
    return format(new Date(value));
  } catch {
    return LOCAL_TIMESTAMP_EMPTY;
  }
}

@Pipe({ name: 'localTimestamp', standalone: true, pure: false })
export class LocalTimestampPipe implements PipeTransform {
  private readonly formatter = inject(ZonedTimeFormatter);

  transform(value: Instant, pointSlug?: string | null): string {
    return render(value, (instant) => this.formatter.timestamp(instant, pointSlug));
  }
}

@Pipe({ name: 'localTime', standalone: true, pure: false })
export class LocalTimePipe implements PipeTransform {
  private readonly formatter = inject(ZonedTimeFormatter);

  transform(value: Instant, pointSlug?: string | null): string {
    return render(value, (instant) => this.formatter.time(instant, pointSlug));
  }
}

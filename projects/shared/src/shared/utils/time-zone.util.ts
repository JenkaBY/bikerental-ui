import { formatDate } from '@angular/common';

const OFFSET_FORMATTERS = new Map<string, Intl.DateTimeFormat>();

function offsetFormatter(zone: string): Intl.DateTimeFormat {
  const cached = OFFSET_FORMATTERS.get(zone);
  if (cached) return cached;
  const created = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' });
  OFFSET_FORMATTERS.set(zone, created);
  return created;
}

export function zoneOffset(instant: Date, zone: string | null): string | undefined {
  if (!zone) return undefined;
  try {
    const name = offsetFormatter(zone)
      .formatToParts(instant)
      .find((part) => part.type === 'timeZoneName')?.value;
    return name?.match(/[+-]\d{2}:\d{2}/)?.[0] ?? '+00:00';
  } catch {
    return undefined;
  }
}

export function formatInZone(
  instant: Date,
  format: string,
  locale: string,
  zone: string | null,
): string {
  return formatDate(instant, format, locale, zoneOffset(instant, zone));
}

export function calendarDayInZone(instant: Date, zone: string | null): Date {
  return new Date(`${formatInZone(instant, 'yyyy-MM-dd', 'en-US', zone)}T00:00:00`);
}

export function startOfDayInZone(day: Date, zone: string | null): Date {
  const local = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  if (!zone) return local;
  const wallClock = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate());
  const estimate = new Date(wallClock - offsetMs(new Date(wallClock), zone, local));
  return new Date(wallClock - offsetMs(estimate, zone, local));
}

export function startOfNextDayInZone(day: Date, zone: string | null): Date {
  return startOfDayInZone(new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1), zone);
}

export function isSameInstant(a: Date, b: Date): boolean {
  return a.getTime() === b.getTime();
}

function offsetMs(instant: Date, zone: string, fallback: Date): number {
  const offset = zoneOffset(instant, zone);
  if (!offset) return -fallback.getTimezoneOffset() * 60_000;
  const [hours, minutes] = offset.slice(1).split(':').map(Number);
  return (offset.startsWith('-') ? -1 : 1) * (hours * 60 + minutes) * 60_000;
}

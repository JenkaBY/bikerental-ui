# Time zones

The API sends every moment as a UTC instant (`2026-11-17T16:18:00Z`). The browser's zone never decides what the admin
and operator apps show.

## Which zone is used

1. The record names a rental point (`pointSlug`, `pickUpPointSlug`): the zone of that point.
2. No point, or the point has no zone: the zone of the business.
3. The business zone is unknown: the zone of the operator's working point. `GET /api/business` is for administrators
   only, so this is what the operator app uses for records without a point.
4. Nothing is known yet (before the first load) and in the platform app, which works across businesses: the browser's zone.

A rental uses its pick-up point throughout, also for equipment returned at another point.

`TimeZoneStore` (`core/state/time-zone.store.ts`) holds the zones and implements this order. `CurrentPointStore`,
`PointAdminStore` and `OwnBusinessStore` feed it when they load.

## How to use it

| Need                                             | Use                                                      |
|--------------------------------------------------|----------------------------------------------------------|
| date and time in a template                      | `{{ t.recordedAt \| localTimestamp: t.pointSlug }}`      |
| time only in a template                          | `{{ r.expectedReturnAt \| localTime: r.pickUpPointSlug }}` |
| the same in TypeScript                           | `ZonedTimeFormatter`                                     |
| "today" or the day of an instant, for a date-only parameter | `TimeZoneStore.calendarDay(instant, pointSlug)` |
| a picked day as an instant range                 | `TimeZoneStore.startOfDay()` / `startOfNextDay()`        |

The server reads `yyyy-MM-dd` filters as days in the point's or business's zone, so "today" taken from the browser can
ask for the wrong day.

The default period of the admin analytics uses the business's zone, and that of the client figures in the platform app
uses the client's zone.

Dates without a time (tariff validity, birth date, report periods) have no zone and are not converted.

## Examples

| Instant (UTC)          | Zone               | Shown              |
|------------------------|--------------------|--------------------|
| `2026-11-17T16:18:00Z` | `Asia/Shanghai`    | 18 November, 00:18 |
| `2026-11-17T16:18:00Z` | `Europe/Minsk`     | 17 November, 19:18 |
| `2026-11-17T20:00:00Z` | `Asia/Kolkata`     | 18 November, 01:30 |
| `2026-11-18T02:30:00Z` | `America/New_York` | 17 November, 21:30 |
| `2026-07-01T10:00:00Z` | `Europe/Berlin`    | 1 July, 12:00 (summer, UTC+2) |
| `2026-12-01T10:00:00Z` | `Europe/Berlin`    | 1 December, 11:00 (winter, UTC+1) |

The offset is taken for the instant itself, so daylight saving is applied correctly to past and future moments.

## Rental cost

The cost request sends UTC instants, and durations are differences between instants, so the zone does not change them.
The amount held for a rental is looked up by day, which is why `ReturnEquipmentCostStore` uses `calendarDay()`.

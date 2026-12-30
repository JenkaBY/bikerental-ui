import { InjectionToken } from '@angular/core';

export const SESSION_DATA_LOADER = new InjectionToken<() => void>('SESSION_DATA_LOADER', {
  providedIn: 'root',
  factory: () => () => undefined,
});

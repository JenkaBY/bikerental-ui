import { InjectionToken, Signal } from '@angular/core';
import type { Observable } from 'rxjs';
import type { BusinessSetting, BusinessSettingChangeWrite } from '../models';

export interface SettingEditStore {
  readonly saving: Signal<boolean>;
  load(): void;
  change(key: string, write: BusinessSettingChangeWrite): Observable<BusinessSetting>;
}

export const SETTING_EDIT_STORE = new InjectionToken<SettingEditStore>('SETTING_EDIT_STORE');

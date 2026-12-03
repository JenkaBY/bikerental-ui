import type {
  PlatformSettingChangeRequest,
  PlatformSettingChangeResponse,
  PlatformSettingResponse,
} from '@api-models';
import type {
  BusinessSetting,
  BusinessSettingChangeWrite,
  PlatformSettingChange,
} from '../models/business-setting.model';
import { BusinessSettingMapper } from './business-setting.mapper';

export class PlatformSettingMapper {
  static fromResponse(r: PlatformSettingResponse): BusinessSetting {
    const value = BusinessSettingMapper.toValue(r.value);
    const stored = r.source === 'STORED';
    return {
      key: r.key,
      description: r.description || r.key,
      valueType: r.valueType,
      kind: BusinessSettingMapper.kindOf(r.valueType),
      unit: r.unit ?? null,
      rules: (r.rules ?? []).map(BusinessSettingMapper.ruleFromResponse),
      permittedLevels: [],
      installationDefault: BusinessSettingMapper.toValue(r.defaultValue),
      businessValue: stored ? value : null,
      effectiveValue: value,
      effectiveSource: stored ? 'PLATFORM' : 'INSTALLATION_DEFAULT',
      version: r.version ?? 0,
      pointValues: [],
    };
  }

  static changeFromResponse(r: PlatformSettingChangeResponse): PlatformSettingChange {
    return {
      key: r.key,
      previousValue: BusinessSettingMapper.toValue(r.previousValue),
      newValue: BusinessSettingMapper.toValue(r.newValue),
      changeKind: r.changeKind,
      changedAt: new Date(r.changedAt),
      changedBy: r.changedBy,
    };
  }

  static toChangeRequest(w: BusinessSettingChangeWrite): PlatformSettingChangeRequest {
    return { value: String(w.value), expectedVersion: w.expectedVersion };
  }
}

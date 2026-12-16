import { Pipe, PipeTransform } from '@angular/core';

export type ChangeValue = string | number | null | undefined;

const ABSENT = '—';

function isAbsent(value: ChangeValue): value is null | undefined | '' {
  return value === null || value === undefined || value === '';
}

export function formatValueChange(previous: ChangeValue, next: ChangeValue): string {
  const after = isAbsent(next) ? ABSENT : String(next);
  return isAbsent(previous) ? `→ ${after}` : `${previous} → ${after}`;
}

@Pipe({ name: 'valueChange', standalone: true })
export class ValueChangePipe implements PipeTransform {
  transform(previous: ChangeValue, next: ChangeValue): string {
    return formatValueChange(previous, next);
  }
}

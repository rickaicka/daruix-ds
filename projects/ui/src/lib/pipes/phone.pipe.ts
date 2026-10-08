import { Pipe, PipeTransform } from '@angular/core';

import { formatPhone } from '../formatters/brazilian-formatters';

@Pipe({
  name: 'drxPhone',
  standalone: true,
})
export class PhonePipe implements PipeTransform {
  transform(value: unknown): string {
    return formatPhone(value);
  }
}

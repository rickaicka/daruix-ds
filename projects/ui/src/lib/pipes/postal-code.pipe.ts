import { Pipe, PipeTransform } from '@angular/core';

import { formatPostalCode } from '../formatters/brazilian-formatters';

@Pipe({
  name: 'drxPostalCode',
  standalone: true,
})
export class PostalCodePipe implements PipeTransform {
  transform(value: unknown): string {
    return formatPostalCode(value);
  }
}

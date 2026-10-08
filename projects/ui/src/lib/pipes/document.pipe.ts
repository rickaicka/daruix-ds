import { Pipe, PipeTransform } from '@angular/core';

import { formatDocument } from '../formatters/brazilian-formatters';

@Pipe({
  name: 'drxDocument',
  standalone: true,
})
export class DocumentPipe implements PipeTransform {
  transform(value: unknown): string {
    return formatDocument(value);
  }
}

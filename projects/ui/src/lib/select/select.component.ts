import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import type {
  FormValueControl,
  ValidationError,
  WithOptionalFieldTree,
} from '@angular/forms/signals';

import type { DrxSelectOption } from './select.types';
import { HubIconComponent } from '../icons/hub-icon.component';

let selectSequence = 0;

@Component({
  selector: 'drx-select',
  standalone: true,
  templateUrl: './select.component.html',
  styleUrl: './select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HubIconComponent],
})
export class DrxSelectComponent implements FormValueControl<string> {
  readonly value = model('');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly WithOptionalFieldTree<ValidationError>[]>([]);
  readonly name = input('');

  readonly label = input('');
  readonly hint = input('');
  readonly placeholder = input('Selecione uma opção');
  readonly id = input<string | null>(null);
  readonly options = input<readonly DrxSelectOption[]>([]);

  readonly touch = output<void>();
  readonly selectionChange = output<string>();

  private readonly selectElement = viewChild<ElementRef<HTMLSelectElement>>('selectElement');
  protected readonly generatedId = `drx-select-${selectSequence++}`;

  protected get resolvedId(): string {
    return this.id() ?? this.generatedId;
  }

  protected handleChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.value.set(value);
    this.selectionChange.emit(value);
  }

  protected handleBlur(): void {
    this.touch.emit();
  }

  focus(options?: FocusOptions): void {
    this.selectElement()?.nativeElement.focus(options);
  }

  reset(): void {
    this.value.set('');
  }
}

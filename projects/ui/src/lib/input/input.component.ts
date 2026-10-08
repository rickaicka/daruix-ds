import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type {
  FormValueControl,
  ValidationError,
  WithOptionalFieldTree,
} from '@angular/forms/signals';

import {
  applyBrazilianMask,
  type DrxInputMask,
} from '../formatters/brazilian-formatters';

export type DrxInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'url'
  | 'search';

export type DrxInputMode =
  | 'none'
  | 'text'
  | 'decimal'
  | 'numeric'
  | 'tel'
  | 'search'
  | 'email'
  | 'url';

let inputSequence = 0;

@Component({
  selector: 'drx-input',
  standalone: true,
  templateUrl: './input.component.html',
  styleUrl: './input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputComponent implements FormValueControl<string> {
  readonly value = model('');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly WithOptionalFieldTree<ValidationError>[]>([]);
  readonly name = input('');

  readonly label = input('');
  readonly placeholder = input('');
  readonly type = input<DrxInputType>('text');
  readonly autocomplete = input('off');
  readonly id = input<string | null>(null);
  readonly minLength = input<number | undefined>(undefined);
  readonly maxLength = input<number | undefined>(undefined);
  readonly inputMode = input<DrxInputMode>('text');
  readonly mask = input<DrxInputMask>('none');

  readonly touch = output<void>();

  private readonly hasBeenTouched = signal(false);
  protected readonly showValidation = computed(
    () => this.hasBeenTouched() && this.invalid(),
  );

  private readonly inputElement = viewChild<ElementRef<HTMLInputElement>>('inputElement');

  protected readonly inputId = `drx-input-${inputSequence++}`;

  protected get resolvedInputId(): string {
    return this.id() ?? this.inputId;
  }

  protected handleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const maskedValue = applyBrazilianMask(target.value, this.mask());

    // Mantém o DOM e o FormValueControl com exatamente o mesmo valor.
    target.value = maskedValue;
    this.value.set(maskedValue);
  }

  protected handleBlur(): void {
    this.hasBeenTouched.set(true);
    this.touch.emit();
  }

  focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }

  reset(): void {
    this.value.set('');
    this.hasBeenTouched.set(false);
  }
}

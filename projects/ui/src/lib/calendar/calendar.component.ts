import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { HubIconComponent } from '../icons/hub-icon.component';
import type {
  FormValueControl,
  ValidationError,
  WithOptionalFieldTree,
} from '@angular/forms/signals';

let calendarSequence = 0;

@Component({
  selector: 'drx-calendar',
  standalone: true,
  imports: [HubIconComponent],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrxCalendarComponent implements FormValueControl<string> {
  readonly value = model('');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly WithOptionalFieldTree<ValidationError>[]>([]);
  readonly name = input('');

  readonly label = input('');
  readonly hint = input('');
  readonly placeholder = input('dd/mm/aaaa');
  readonly id = input<string | null>(null);
  readonly minDate = input<string | null>(null);
  readonly maxDate = input<string | null>(null);

  readonly touch = output<void>();

  private readonly inputElement = viewChild<ElementRef<HTMLInputElement>>('inputElement');
  protected readonly generatedId = `drx-calendar-${calendarSequence++}`;

  protected get resolvedId(): string {
    return this.id() ?? this.generatedId;
  }

  protected handleInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected handleBlur(): void {
    this.touch.emit();
  }

  protected openCalendar(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }

    const element = this.inputElement()?.nativeElement;

    if (!element) {
      return;
    }

    element.focus();

    if ('showPicker' in element) {
      try {
        element.showPicker();
      } catch {
        // O browser pode bloquear showPicker fora de uma interação permitida.
      }
    }
  }

  focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }

  reset(): void {
    this.value.set('');
  }
}

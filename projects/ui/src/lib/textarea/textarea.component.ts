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

export type DrxTextareaResize = 'none' | 'vertical' | 'horizontal' | 'both';
export type DrxTextareaWrap = 'soft' | 'hard' | 'off';

let textareaSequence = 0;

@Component({
  selector: 'drx-textarea',
  standalone: true,
  templateUrl: './textarea.component.html',
  styleUrl: './textarea.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaComponent implements FormValueControl<string> {
  readonly value = model('');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly WithOptionalFieldTree<ValidationError>[]>([]);
  readonly name = input('');

  readonly label = input('');
  readonly placeholder = input('');
  readonly autocomplete = input('off');
  readonly id = input<string | null>(null);
  readonly rows = input(3);
  readonly minLength = input<number | undefined>(undefined);
  readonly maxLength = input<number | undefined>(undefined);
  readonly resize = input<DrxTextareaResize>('vertical');
  readonly wrap = input<DrxTextareaWrap>('soft');

  readonly touch = output<void>();

  private readonly hasBeenTouched = signal(false);
  protected readonly showValidation = computed(
    () => this.hasBeenTouched() && this.invalid(),
  );

  private readonly textareaElement = viewChild<ElementRef<HTMLTextAreaElement>>('textareaElement');

  protected readonly textareaId = `drx-textarea-${textareaSequence++}`;

  protected get resolvedTextareaId(): string {
    return this.id() ?? this.textareaId;
  }

  protected handleInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.value.set(target.value);
  }

  protected handleBlur(): void {
    this.hasBeenTouched.set(true);
    this.touch.emit();
  }

  focus(options?: FocusOptions): void {
    this.textareaElement()?.nativeElement.focus(options);
  }

  reset(): void {
    this.value.set('');
    this.hasBeenTouched.set(false);
  }
}

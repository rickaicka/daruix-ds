import { ComponentFixture, TestBed } from '@angular/core/testing';

import { of, Subject } from 'rxjs';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DrxAutocompleteComponent } from './autocomplete.component';

import type { DrxAutocompleteSearch } from './autocomplete.types';

interface TestOption {
  id: number;
  label: string;
}

describe('DrxAutocompleteComponent', () => {
  let component: DrxAutocompleteComponent<TestOption>;

  let fixture: ComponentFixture<DrxAutocompleteComponent<TestOption>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrxAutocompleteComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DrxAutocompleteComponent) as ComponentFixture<
      DrxAutocompleteComponent<TestOption>
    >;

    component = fixture.componentInstance;

    fixture.componentRef.setInput('search', (() =>
      of([])) satisfies DrxAutocompleteSearch<TestOption>);

    fixture.componentRef.setInput('debounceMs', 0);

    fixture.componentRef.setInput('displayWith', (option: TestOption) => option.label);

    fixture.componentRef.setInput('identifyBy', (option: TestOption) => option.id);

    fixture.detectChanges();

    await fixture.whenStable();
  });

  function nativeInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input') as HTMLInputElement;
  }

  function focusInput(): HTMLInputElement {
    const input = nativeInput();

    input.dispatchEvent(new Event('focus'));

    fixture.detectChanges();

    return input;
  }

  function typeValue(value: string): HTMLInputElement {
    const input = focusInput();

    input.value = value;

    input.dispatchEvent(new Event('input'));

    fixture.detectChanges();

    return input;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should append the next page when the dropdown reaches the scroll threshold', async () => {
    const search = vi.fn<DrxAutocompleteSearch<TestOption>>((_term, page) =>
      of({
        items:
          page === 1
            ? [
                {
                  id: 1,
                  label: 'Metal 1',
                },
                {
                  id: 2,
                  label: 'Metal 2',
                },
              ]
            : [
                {
                  id: 2,
                  label: 'Metal 2',
                },
                {
                  id: 3,
                  label: 'Metal 3',
                },
              ],

        hasMore: page === 1,

        total: 3,
      }),
    );

    fixture.componentRef.setInput('search', search);

    fixture.componentRef.setInput('pageSize', 2);

    typeValue('metal');

    await new Promise((resolve) => setTimeout(resolve, 0));

    fixture.detectChanges();

    const listboxId = nativeInput().getAttribute('aria-controls');

    expect(listboxId).toBeTruthy();

    await fixture.whenStable();
    fixture.detectChanges();

    const dropdown = await vi.waitFor(
      () => {
        fixture.detectChanges();

        const element = document.getElementById(listboxId!);

        expect(element).not.toBeNull();
        return element!;
      },
      { timeout: 2000 },
    );

    Object.defineProperties(dropdown!, {
      scrollHeight: {
        configurable: true,
        value: 300,
      },

      clientHeight: {
        configurable: true,
        value: 200,
      },

      scrollTop: {
        configurable: true,
        value: 60,
      },
    });

    dropdown!.dispatchEvent(new Event('scroll'));

    await new Promise((resolve) => setTimeout(resolve, 0));

    fixture.detectChanges();

    const options = document
      .getElementById(listboxId!)!
      .querySelectorAll('.drx-autocomplete__option');

    expect(search).toHaveBeenNthCalledWith(1, 'metal', 1, 2);

    expect(search).toHaveBeenNthCalledWith(2, 'metal', 2, 2);

    expect(options).toHaveLength(3);
  });

  it('should keep supporting search functions that return an array', async () => {
    const legacySearch: DrxAutocompleteSearch<TestOption> = () =>
      of([
        {
          id: 1,
          label: 'Resultado legado',
        },
      ]);

    fixture.componentRef.setInput('search', legacySearch);

    typeValue('legado');

    await new Promise((resolve) => setTimeout(resolve, 0));

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.drx-autocomplete__option')).toHaveLength(1);
  });

  it('should emit free text without selecting an option when allowFreeText is true', async () => {
    fixture.componentRef.setInput('allowFreeText', true);

    const emitted: string[] = [];

    component.freeTextChange.subscribe((value) => emitted.push(value));

    const input = typeValue('Cliente Novo Ltda.');

    await new Promise((resolve) => setTimeout(resolve, 0));

    fixture.detectChanges();

    expect(component.value()).toBeNull();

    expect(emitted.at(-1)).toBe('Cliente Novo Ltda.');

    expect(input.value).toBe('Cliente Novo Ltda.');
  });

  it('should keep typed free text after editing a previously selected option', async () => {
    fixture.componentRef.setInput('allowFreeText', true);

    component.value.set({
      id: 1,
      label: 'Cliente Existente',
    });

    fixture.detectChanges();

    const input = focusInput();

    input.value = 'Cliente Novo';

    input.dispatchEvent(new Event('input'));

    await new Promise((resolve) => setTimeout(resolve, 0));

    fixture.detectChanges();

    expect(component.value()).toBeNull();

    expect(input.value).toBe('Cliente Novo');
  });

  it('should emit an empty free text value when clearing', async () => {
    fixture.componentRef.setInput('allowFreeText', true);

    const emitted: string[] = [];

    component.freeTextChange.subscribe((value) => emitted.push(value));

    typeValue('Cliente Novo');

    const clearButton = fixture.nativeElement.querySelector(
      '.drx-autocomplete__clear',
    ) as HTMLButtonElement;

    clearButton.dispatchEvent(new PointerEvent('pointerdown'));

    await fixture.whenStable();

    fixture.detectChanges();

    expect(emitted.at(-1)).toBe('');
  });

  it('should only render validation state after blur', async () => {
    fixture.componentRef.setInput('invalid', true);

    fixture.componentRef.setInput('errors', [
      {
        message: 'Campo obrigatório.',
      },
    ]);

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drx-autocomplete--invalid')).toBeNull();

    expect(fixture.nativeElement.querySelector('.drx-autocomplete__errors')).toBeNull();

    const input = focusInput();

    input.dispatchEvent(new Event('blur'));

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drx-autocomplete--invalid')).not.toBeNull();

    expect(fixture.nativeElement.querySelector('.drx-autocomplete__errors')).not.toBeNull();
  });

  it('should clear the visual validation state after reset', () => {
    fixture.componentRef.setInput('invalid', true);

    fixture.componentRef.setInput('errors', [
      {
        message: 'Campo obrigatório.',
      },
    ]);

    fixture.detectChanges();

    const input = focusInput();

    input.dispatchEvent(new Event('blur'));

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drx-autocomplete--invalid')).not.toBeNull();

    component.reset();

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drx-autocomplete--invalid')).toBeNull();
  });

  it('should not reopen the dropdown when a search finishes after the field loses focus', async () => {
    const response$ = new Subject<readonly TestOption[]>();

    const search = vi.fn<DrxAutocompleteSearch<TestOption>>(() => response$);

    fixture.componentRef.setInput('search', search);

    const input = focusInput();

    input.value = 'metal';

    input.dispatchEvent(new Event('input'));

    await new Promise((resolve) => setTimeout(resolve, 0));

    fixture.detectChanges();

    input.dispatchEvent(new Event('blur'));

    response$.next([
      {
        id: 1,
        label: 'Metal',
      },
    ]);

    response$.complete();

    await new Promise((resolve) => setTimeout(resolve, 150));

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drx-autocomplete__dropdown')).toBeNull();
  });
});

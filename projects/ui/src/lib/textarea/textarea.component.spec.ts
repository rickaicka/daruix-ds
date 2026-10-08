import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { TextareaComponent } from './textarea.component';

describe('TextareaComponent', () => {
  let component: TextareaComponent;
  let fixture: ComponentFixture<TextareaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TextareaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TextareaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  function nativeTextarea(): HTMLTextAreaElement {
    return fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render label, placeholder and rows', () => {
    fixture.componentRef.setInput('label', 'Considerações');
    fixture.componentRef.setInput('placeholder', 'Digite as considerações');
    fixture.componentRef.setInput('rows', 5);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('label').textContent).toContain('Considerações');
    expect(nativeTextarea().placeholder).toBe('Digite as considerações');
    expect(nativeTextarea().rows).toBe(5);
  });

  it('should update value when the user types', () => {
    const textarea = nativeTextarea();
    textarea.value = 'Texto do orçamento';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.value()).toBe('Texto do orçamento');
  });

  it('should expose readonly and disabled states', () => {
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    expect(nativeTextarea().readOnly).toBe(true);

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(nativeTextarea().disabled).toBe(true);
  });

  it('should emit touch on blur', () => {
    let touched = false;
    component.touch.subscribe(() => {
      touched = true;
    });

    nativeTextarea().dispatchEvent(new Event('blur'));
    expect(touched).toBe(true);
  });

  it('should only show validation after the control is touched', () => {
    fixture.componentRef.setInput('invalid', true);
    fixture.componentRef.setInput('errors', [{ message: 'Campo obrigatório.' }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drx-textarea--invalid')).toBeNull();

    nativeTextarea().dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drx-textarea--invalid')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.drx-textarea__errors')?.textContent)
      .toContain('Campo obrigatório.');
  });

  it('should clear value and validation state after reset', () => {
    component.value.set('abc');
    fixture.componentRef.setInput('invalid', true);
    fixture.componentRef.setInput('errors', [{ message: 'Erro.' }]);
    nativeTextarea().dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    component.reset();
    fixture.detectChanges();

    expect(component.value()).toBe('');
    expect(fixture.nativeElement.querySelector('.drx-textarea--invalid')).toBeNull();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { InputComponent } from './input.component';

describe('InputComponent', () => {
  let component: InputComponent;
  let fixture: ComponentFixture<InputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InputComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InputComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  function nativeInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input') as HTMLInputElement;
  }

  function typeValue(value: string): HTMLInputElement {
    const input = nativeInput();
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    return input;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render label and placeholder', () => {
    fixture.componentRef.setInput('label', 'Especificação');
    fixture.componentRef.setInput('placeholder', 'Preencha a especificação do insumo');
    fixture.detectChanges();

    const label = fixture.nativeElement.querySelector('label');
    const input = nativeInput();

    expect(label.textContent).toContain('Especificação');
    expect(input.getAttribute('placeholder')).toBe('Preencha a especificação do insumo');
  });

  it('should update value when the user types without mask', () => {
    typeValue('Cimento');
    expect(component.value()).toBe('Cimento');
  });

  it('should mask CPF while typing', () => {
    fixture.componentRef.setInput('mask', 'cpf');
    const input = typeValue('52998224725');

    expect(input.value).toBe('529.982.247-25');
    expect(component.value()).toBe('529.982.247-25');
  });

  it('should mask CNPJ while typing', () => {
    fixture.componentRef.setInput('mask', 'cnpj');
    const input = typeValue('11222333000181');

    expect(input.value).toBe('11.222.333/0001-81');
    expect(component.value()).toBe('11.222.333/0001-81');
  });

  it('should mask CEP while typing', () => {
    fixture.componentRef.setInput('mask', 'cep');
    const input = typeValue('04121000');

    expect(input.value).toBe('04121-000');
  });

  it('should mask fixed and mobile phone numbers', () => {
    fixture.componentRef.setInput('mask', 'phone');

    expect(typeValue('1130833391').value).toBe('(11) 3083-3391');
    expect(typeValue('11999998888').value).toBe('(11) 99999-8888');
  });

  it('should remove non numeric characters when a numeric mask is active', () => {
    fixture.componentRef.setInput('mask', 'cpf');
    expect(typeValue('abc529.982x247-25').value).toBe('529.982.247-25');
  });

  it('should expose inputmode', () => {
    fixture.componentRef.setInput('inputMode', 'numeric');
    fixture.detectChanges();
    expect(nativeInput().getAttribute('inputmode')).toBe('numeric');
  });

  it('should emit touch on blur', () => {
    let touched = false;
    component.touch.subscribe(() => {
      touched = true;
    });

    nativeInput().dispatchEvent(new Event('blur'));
    expect(touched).toBe(true);
  });

  it('should only show validation after the control is touched', () => {
    fixture.componentRef.setInput('invalid', true);
    fixture.componentRef.setInput('errors', [{ message: 'Campo obrigatório.' }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drx-input--invalid')).toBeNull();
    expect(fixture.nativeElement.querySelector('.drx-input__errors')).toBeNull();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drx-input--invalid')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.drx-input__errors')).not.toBeNull();
  });


  it('should clear the visual validation state after reset', () => {
    fixture.componentRef.setInput('invalid', true);
    fixture.componentRef.setInput('errors', [{ message: 'Campo obrigatório.' }]);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.drx-input--invalid')).not.toBeNull();

    component.reset();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drx-input--invalid')).toBeNull();
  });

});

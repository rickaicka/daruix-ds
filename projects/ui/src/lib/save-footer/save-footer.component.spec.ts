import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { spyOn } from 'storybook/test';

import { SaveFooterComponent } from './save-footer.component';

@Component({
  standalone: true,
  imports: [SaveFooterComponent],
  template: `
    <drx-save-footer
      [showCancel]="false"
      [showSaveAndContinue]="false"
      [showSave]="false"
      [sticky]="true"
    >
      <button drxFooterStart type="button">Cancelar alterações</button>
      <button drxFooterAction type="button">Etapa anterior</button>
      <button drxFooterAction type="button">Próxima etapa</button>
      <button drxFooterEnd type="button">Finalizar</button>
    </drx-save-footer>
  `,
})
class FlexibleFooterHostComponent {}

describe('SaveFooterComponent', () => {
  let fixture: ComponentFixture<SaveFooterComponent>;
  let component: SaveFooterComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaveFooterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SaveFooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const text = (selector: string): string =>
    (fixture.nativeElement.querySelector(selector)?.textContent ?? '').replace(/\s+/g, ' ').trim();

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the default actions', () => {
    expect(fixture.nativeElement.textContent).toContain('Cancelar');
    expect(fixture.nativeElement.textContent).toContain('Salvar e continuar');
    expect(fixture.nativeElement.textContent).toContain('Salvar');
  });

  it('should render Atualizar when editing', () => {
    fixture.componentRef.setInput('editing', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Atualizar');
  });

  it('should hide each default action independently', () => {
    fixture.componentRef.setInput('showCancel', false);
    fixture.componentRef.setInput('showSaveAndContinue', false);
    fixture.componentRef.setInput('showSave', false);
    fixture.detectChanges();

    expect(text('.drx-save-footer')).toBe('');
  });

  it('should emit the default actions', () => {
    const cancelSpy = spyOn(component.cancel, 'emit');
    const saveSpy = spyOn(component.save, 'emit');
    const continueSpy = spyOn(component.saveAndContinue, 'emit');

    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[0].click();
    buttons[1].click();
    buttons[2].click();

    expect(cancelSpy).toHaveBeenCalledTimes(1);
    expect(continueSpy).toHaveBeenCalledTimes(1);
    expect(saveSpy).toHaveBeenCalledTimes(1);
  });

  it('should disable save actions while saving', () => {
    fixture.componentRef.setInput('saving', true);
    fixture.detectChanges();

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ) as HTMLButtonElement[];

    expect(buttons.every((button) => button.disabled)).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Salvando...');
  });

  it('should apply sticky mode', () => {
    fixture.componentRef.setInput('sticky', true);
    fixture.componentRef.setInput('stickyOffset', '12px');
    fixture.detectChanges();

    const footer = fixture.nativeElement.querySelector('.drx-save-footer') as HTMLElement;
    expect(footer.classList.contains('drx-save-footer--sticky')).toBe(true);
    expect(footer.style.getPropertyValue('--drx-save-footer-sticky-offset')).toBe('12px');
  });
});

describe('SaveFooterComponent projection', () => {
  it('should project arbitrary start, action and end content', async () => {
    await TestBed.configureTestingModule({
      imports: [FlexibleFooterHostComponent],
    }).compileComponents();

    const host = TestBed.createComponent(FlexibleFooterHostComponent);
    host.detectChanges();

    const native = host.nativeElement as HTMLElement;
    const start = native.querySelector('.drx-save-footer__start');
    const actions = native.querySelector('.drx-save-footer__actions');

    expect(start?.textContent).toContain('Cancelar alterações');
    expect(actions?.textContent).toContain('Etapa anterior');
    expect(actions?.textContent).toContain('Próxima etapa');
    expect(actions?.textContent).toContain('Finalizar');
    expect(native.querySelector('.drx-save-footer--sticky')).not.toBeNull();
  });
});

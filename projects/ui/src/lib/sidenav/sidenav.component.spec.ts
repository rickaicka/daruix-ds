import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, vi } from 'vitest';

import { DrxSidenavComponent } from './sidenav.component';

describe('DrxSidenavComponent', () => {
  let fixture: ComponentFixture<DrxSidenavComponent>;
  let component: DrxSidenavComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrxSidenavComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DrxSidenavComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
  });

  it('emite button ao clicar em fechar', () => {
    const spy = vi.fn();
    component.close.subscribe(spy);

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.drx-sidenav__close');
    button.click();

    expect(spy).toHaveBeenCalledWith('button');
  });

  it('emite backdrop ao clicar fora quando permitido', () => {
    const spy = vi.fn();
    component.close.subscribe(spy);

    const backdrop: HTMLButtonElement = fixture.nativeElement.querySelector('.drx-sidenav__backdrop');
    backdrop.click();

    expect(spy).toHaveBeenCalledWith('backdrop');
  });

  it('não fecha por backdrop quando desabilitado', () => {
    const spy = vi.fn();
    component.close.subscribe(spy);
    fixture.componentRef.setInput('closeOnBackdrop', false);
    fixture.detectChanges();

    const backdrop: HTMLButtonElement = fixture.nativeElement.querySelector('.drx-sidenav__backdrop');
    backdrop.click();

    expect(spy).not.toHaveBeenCalled();
  });

  it('emite escape quando aberto', () => {
    const spy = vi.fn();
    component.close.subscribe(spy);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(spy).toHaveBeenCalledWith('escape');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TabsComponent } from './tabs.component';

describe('TabsComponent', () => {
  let fixture: ComponentFixture<TabsComponent>;
  let component: TabsComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TabsComponent);

    component = fixture.componentInstance;

    fixture.componentRef.setInput('tabs', [
      {
        id: 'cadastro',
        label: 'Cadastro',
        icon: 'clipboard-list',
      },
      {
        id: 'contatos',
        label: 'Contatos',
        icon: 'package',
      },
      {
        id: 'historico',
        label: 'Histórico',
        disabled: true,
      },
    ]);

    fixture.componentRef.setInput('activeId', 'cadastro');

    fixture.detectChanges();
  });

  it('renders the configured tabs and active state', () => {
    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]');

    expect(tabs).toHaveLength(3);

    expect(tabs[0].getAttribute('aria-selected')).toBe('true');

    expect(tabs[2].disabled).toBe(true);
  });

  it('updates activeId and emits the selected item', () => {
    const listener = vi.fn();

    component.tabChange.subscribe(listener);

    fixture.nativeElement.querySelectorAll('[role="tab"]')[1].click();

    expect(component.activeId()).toBe('contatos');

    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'contatos',
      }),
    );
  });

  it('does not emit when selecting the current tab', () => {
    const listener = vi.fn();

    component.tabChange.subscribe(listener);

    fixture.nativeElement.querySelectorAll('[role="tab"]')[0].click();

    expect(listener).not.toHaveBeenCalled();
  });

  it('navigates with arrow keys and skips disabled tabs', () => {
    const first = fixture.nativeElement.querySelectorAll('[role="tab"]')[0];

    first.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        bubbles: true,
      }),
    );

    fixture.detectChanges();

    expect(component.activeId()).toBe('contatos');
  });

  it('supports Home keyboard navigation', () => {
    fixture.componentRef.setInput('activeId', 'contatos');

    fixture.detectChanges();

    const second = fixture.nativeElement.querySelectorAll('[role="tab"]')[1];

    second.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Home',
        bubbles: true,
      }),
    );

    fixture.detectChanges();

    expect(component.activeId()).toBe('cadastro');
  });

  it('supports steps variant with prefix and completed state', () => {
    fixture.componentRef.setInput('variant', 'steps');

    fixture.componentRef.setInput('tabs', [
      {
        id: 'foundation',
        label: 'Fundação',
        prefix: 1,
        state: 'completed',
      },
      {
        id: 'structure',
        label: 'Estrutura',
        prefix: 2,
      },
      {
        id: 'finishing',
        label: 'Acabamento',
        prefix: 3,
      },
    ]);

    fixture.componentRef.setInput('activeId', 'structure');

    fixture.detectChanges();

    const nav = fixture.nativeElement.querySelector('.drx-tabs');

    expect(nav.classList.contains('drx-tabs--steps')).toBe(true);

    const prefixes = fixture.nativeElement.querySelectorAll('.drx-tabs__prefix');

    expect(prefixes).toHaveLength(3);

    expect(prefixes[0].textContent.trim()).toBe('1');

    const completed = fixture.nativeElement.querySelector('.drx-tabs__tab--completed');

    expect(completed).toBeTruthy();

    expect(completed.textContent).toContain('Fundação');

    const active = fixture.nativeElement.querySelector('.drx-tabs__tab--active');

    expect(active.textContent).toContain('Estrutura');
  });
});

import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';

import { HubIconComponent } from '../icons/hub-icon.component';

import type { DrxTabItem, DrxTabsSize, DrxTabsVariant } from './tabs.types';

@Component({
  selector: 'drx-tabs',
  standalone: true,
  imports: [HubIconComponent],
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'drx-tabs-host',
  },
})
export class TabsComponent {
  /**
   * Itens exibidos pelo componente.
   */
  readonly tabs = input.required<readonly DrxTabItem[]>();

  /**
   * ID da tab atualmente selecionada.
   *
   * Pode ser usado com two-way binding:
   *
   * [(activeId)]="activeTab"
   */
  readonly activeId = model<string | null>(null);

  /**
   * Tamanho visual das tabs.
   */
  readonly size = input<DrxTabsSize>('medium');

  /**
   * Variação visual:
   *
   * tabs  -> navegação tradicional
   * steps -> navegação sequencial / etapas
   */
  readonly variant = input<DrxTabsVariant>('tabs');

  /**
   * Label acessível do tablist.
   */
  readonly ariaLabel = input('Navegação por abas');

  /**
   * Faz os itens ocuparem igualmente toda a largura.
   */
  readonly stretch = input(false);

  /**
   * Emitido além de activeIdChange para consumidores
   * que precisam receber o objeto completo selecionado.
   */
  readonly tabChange = output<DrxTabItem>();

  /**
   * ID efetivamente selecionado.
   *
   * Caso activeId seja inválido, inexistente ou esteja
   * desabilitado, usa a primeira tab habilitada.
   */
  readonly selectedId = computed<string | null>(() => {
    const items = this.tabs();
    const requestedId = this.activeId();

    const requestedTab = items.find((tab) => tab.id === requestedId && !tab.disabled);

    if (requestedTab) {
      return requestedTab.id;
    }

    return items.find((tab) => !tab.disabled)?.id ?? null;
  });

  /**
   * Informa se a tab está ativa.
   */
  isActive(tab: DrxTabItem): boolean {
    return tab.id === this.selectedId();
  }

  /**
   * Informa se a tab representa uma etapa concluída.
   */
  isCompleted(tab: DrxTabItem): boolean {
    return tab.state === 'completed';
  }

  /**
   * Seleciona uma tab.
   */
  select(tab: DrxTabItem): void {
    if (tab.disabled || this.isActive(tab)) {
      return;
    }

    this.activeId.set(tab.id);
    this.tabChange.emit(tab);
  }

  /**
   * Navegação acessível pelo teclado.
   *
   * ArrowLeft  -> anterior
   * ArrowRight -> próxima
   * Home       -> primeira
   * End        -> última
   *
   * Tabs desabilitadas são ignoradas.
   */
  handleKeydown(event: KeyboardEvent, index: number): void {
    const directionByKey: Partial<Record<string, number>> = {
      ArrowLeft: -1,
      ArrowRight: 1,
    };

    const direction = directionByKey[event.key];

    const isHome = event.key === 'Home';

    const isEnd = event.key === 'End';

    if (direction === undefined && !isHome && !isEnd) {
      return;
    }

    event.preventDefault();

    const enabledTabs = this.tabs()
      .map((tab, tabIndex) => ({
        tab,
        tabIndex,
      }))
      .filter(({ tab }) => !tab.disabled);

    if (!enabledTabs.length) {
      return;
    }

    const currentEnabledIndex = enabledTabs.findIndex(({ tabIndex }) => tabIndex === index);

    let targetEnabledIndex: number;

    if (isHome) {
      targetEnabledIndex = 0;
    } else if (isEnd) {
      targetEnabledIndex = enabledTabs.length - 1;
    } else {
      const current = currentEnabledIndex >= 0 ? currentEnabledIndex : 0;

      targetEnabledIndex = (current + direction! + enabledTabs.length) % enabledTabs.length;
    }

    const target = enabledTabs[targetEnabledIndex];

    if (!target) {
      return;
    }

    this.select(target.tab);

    const tabList = (event.currentTarget as HTMLElement).closest('[role="tablist"]');

    const buttons = tabList?.querySelectorAll<HTMLButtonElement>('[role="tab"]');

    buttons?.item(target.tabIndex).focus();
  }

  /**
   * Resolve o painel controlado pela tab.
   */
  panelId(tab: DrxTabItem): string {
    return tab.ariaControls ?? `drx-tab-panel-${tab.id}`;
  }
}

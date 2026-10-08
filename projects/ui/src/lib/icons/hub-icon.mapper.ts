import { Type } from '@angular/core';

import * as Lucide from '@lucide/angular';

type HubIconComponent = Type<unknown> & {
  readonly icon?: {
    readonly name?: string;
  };
};

const FALLBACK_ICON = Lucide.LucideCircleHelp;

/**
 * Aliases do Daruix Hub que não são nomes oficiais do catálogo Lucide.
 *
 * Os nomes oficiais (ex.: "shopping-cart", "book-user", "alarm-clock")
 * são registrados automaticamente a partir de todos os componentes
 * exportados por @lucide/angular.
 */
const HUB_ICON_ALIASES: Readonly<Record<string, string>> = {
  dashboard: 'layout-grid',
  grid_view: 'layout-grid',
  'lucide-layout': 'layout-grid',

  proposta: 'file-text',
  description: 'file-text',
  article: 'file-text',
  po: 'file-text',
  request_quote: 'file-text',

  obra: 'building-2',
  engineering: 'building-2',
  business: 'building-2',

  financeiro: 'wallet',
  payments: 'wallet',

  relatorio: 'chart-bar',
  user_profile: 'user',

  admin: 'settings',
  admin_panel_settings: 'shield-check',
  favorito: 'star',

  'eye-outline': 'eye',
  'trash-outline': 'trash',
  'send-outline': 'send',

  tune: 'sliders-horizontal',
  calculate: 'calculator',
};

function toKebabCase(value: string): string {
  return value
    .trim()
    .replace(/^Lucide/, 'lucide-')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

function isLucideIconComponent(value: unknown): value is HubIconComponent {
  if (typeof value !== 'function') {
    return false;
  }

  const component = value as HubIconComponent;

  return (
    typeof component.icon === 'object' &&
    component.icon !== null &&
    typeof component.icon.name === 'string' &&
    component.icon.name.length > 0
  );
}

function registerIconName(
  map: Record<string, Type<unknown>>,
  name: string,
  component: Type<unknown>,
): void {
  const normalizedName = toKebabCase(name);

  if (!normalizedName) {
    return;
  }

  map[normalizedName] = component;
}

function createLucideIconMap(): Record<string, Type<unknown>> {
  const map: Record<string, Type<unknown>> = {};

  for (const [exportName, exportedValue] of Object.entries(Lucide)) {
    if (!exportName.startsWith('Lucide') || !isLucideIconComponent(exportedValue)) {
      continue;
    }

    const component = exportedValue as Type<unknown>;
    const officialName = exportedValue.icon?.name;
    const exportAlias = exportName.slice('Lucide'.length);

    // Nome oficial exibido em https://lucide.dev/icons/
    if (officialName) {
      registerIconName(map, officialName, component);
    }

    // Também aceita o nome do export Angular e aliases/deprecated aliases.
    // Ex.: LucideShoppingCart -> shopping-cart / lucide-shopping-cart.
    registerIconName(map, exportAlias, component);
    registerIconName(map, exportName, component);
  }

  return map;
}

const LUCIDE_ICON_MAP = createLucideIconMap();

function createHubIconMap(): Record<string, Type<unknown>> {
  const aliases = Object.entries(HUB_ICON_ALIASES).reduce<Record<string, Type<unknown>>>(
    (map, [alias, target]) => {
      const targetIcon = LUCIDE_ICON_MAP[toKebabCase(target)];

      if (targetIcon) {
        registerIconName(map, alias, targetIcon);
      }

      return map;
    },
    {},
  );

  return {
    ...aliases,
    // Nomes oficiais sempre vencem aliases legados com o mesmo nome.
    ...LUCIDE_ICON_MAP,
  };
}

/**
 * Contém todos os ícones disponibilizados pela versão instalada de
 * @lucide/angular, indexados pelo nome oficial do Lucide.
 *
 * Também mantém os aliases específicos/legados usados pelo Daruix Hub.
 */
export const HUB_ICON_MAP: Readonly<Record<string, Type<unknown>>> =
  Object.freeze(createHubIconMap());

export function getHubIcon(iconName?: string | null): Type<unknown> {
  if (!iconName) {
    return FALLBACK_ICON;
  }

  const normalizedName = toKebabCase(iconName);

  return HUB_ICON_MAP[normalizedName] ?? FALLBACK_ICON;
}

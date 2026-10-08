import { describe, expect, it } from 'vitest';

import {
  LucideAlarmClock,
  LucideCalculator,
  LucideCircleHelp,
  LucideFolderKanban,
  LucideSettings,
  LucideShoppingCart,
  LucideSlidersHorizontal,
} from '@lucide/angular';

import { HUB_ICON_MAP, getHubIcon } from './hub-icon.mapper';

describe('getHubIcon', () => {
  it.each([
    ['settings', LucideSettings],
    ['folder-kanban', LucideFolderKanban],
    ['shopping_cart', LucideShoppingCart],
    ['sliders-horizontal', LucideSlidersHorizontal],
    ['calculator', LucideCalculator],
  ] as const)('resolve o ícone recebido do BE: %s', (name, expected) => {
    expect(getHubIcon(name)).toBe(expected);
  });

  it('normaliza maiúsculas, espaços, hífen, underscore e nome do export Angular', () => {
    expect(getHubIcon('  SHOPPING CART  ')).toBe(LucideShoppingCart);
    expect(getHubIcon('folder_kanban')).toBe(LucideFolderKanban);
    expect(getHubIcon('LucideShoppingCart')).toBe(LucideShoppingCart);
  });

  it('resolve automaticamente um ícone que não depende dos aliases do Hub', () => {
    expect(getHubIcon('alarm-clock')).toBe(LucideAlarmClock);
  });

  it('mantém aliases legados do Hub', () => {
    expect(getHubIcon('dashboard')).toBe(getHubIcon('layout-grid'));
    expect(getHubIcon('tune')).toBe(LucideSlidersHorizontal);
    expect(getHubIcon('calculate')).toBe(LucideCalculator);
  });

  it('mantém os nomes oficiais no mapper', () => {
    expect(HUB_ICON_MAP['shopping-cart']).toBe(LucideShoppingCart);
    expect(HUB_ICON_MAP['alarm-clock']).toBe(LucideAlarmClock);
  });

  it('usa circle-help para nome vazio ou desconhecido', () => {
    expect(getHubIcon()).toBe(LucideCircleHelp);
    expect(getHubIcon(null)).toBe(LucideCircleHelp);
    expect(getHubIcon('icone-que-nao-existe')).toBe(LucideCircleHelp);
  });
});

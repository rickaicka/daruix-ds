import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DrxSidebarComponent } from './drx-sidebar';
import { DrxSidebarModule, DrxSidebarSelection } from './drx-sidebar.models';

describe('DrxSidebarComponent', () => {
  let fixture: ComponentFixture<DrxSidebarComponent>;
  let component: DrxSidebarComponent;

  const items: readonly DrxSidebarModule[] = [
    {
      id: 'obras',
      label: 'Obras',
      icon: 'building',
      route: '/hub/obras',
      categories: [
        {
          id: 'obras:compras',
          label: 'Compras e Suprimentos',
          icon: 'shopping-cart',
          features: [
            {
              id: 'obras:compras:composicao',
              label: 'Composição de Serviços',
              route: '/hub/obras/composicao-servicos',
              icon: 'clipboard-list',
            },
          ],
        },
        {
          id: 'obras:controles',
          label: 'Controles',
          icon: 'sliders-horizontal',
          features: [
            {
              id: 'obras:controles:orcamentos',
              label: 'Planilha de Orçamentos',
              route: '/hub/obras/planilha-orcamentos',
              icon: 'calculator',
            },
          ],
        },
      ],
    },
    {
      id: 'financeiro',
      label: 'Financeiro',
      icon: 'wallet',
      route: '/hub/financeiro',
      categories: [],
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrxSidebarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DrxSidebarComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('items', items);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('abre somente o módulo e a categoria da feature ativa', () => {
    fixture.componentRef.setInput('currentRoute', '/hub/obras/planilha-orcamentos/15?tab=itens');

    fixture.detectChanges();

    expect(component.activeModuleId()).toBe('obras');
    expect(component.activeCategoryId()).toBe('obras:controles');
    expect(component.activeFeatureId()).toBe('obras:controles:orcamentos');
    expect(component.expandedModuleId()).toBe('obras');
    expect(component.expandedCategoryId()).toBe('obras:controles');
  });

  it('recolhe toda a árvore quando a rota não pertence ao menu', () => {
    fixture.componentRef.setInput('currentRoute', '/hub/dashboard');

    fixture.detectChanges();

    expect(component.activePath()).toBeNull();
    expect(component.expandedModuleId()).toBeNull();
    expect(component.expandedCategoryId()).toBeNull();
  });

  it('descarta expansões manuais quando a rota muda', () => {
    fixture.componentRef.setInput('currentRoute', '/hub/obras/planilha-orcamentos');

    fixture.detectChanges();

    const obrasModule = items[0];
    const comprasCategory = obrasModule.categories[0];

    component.toggleCategory(obrasModule, comprasCategory);

    expect(component.expandedCategoryId()).toBe('obras:compras');

    fixture.componentRef.setInput('currentRoute', '/hub/financeiro');

    fixture.detectChanges();

    expect(component.expandedModuleId()).toBe('financeiro');
    expect(component.expandedCategoryId()).toBeNull();
  });

  it('abre a rota da funcionalidade em uma nova guia sem emitir navegação', () => {
    const windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    let selected: DrxSidebarSelection | null = null;

    const subscription = component.itemSelected.subscribe((value) => {
      selected = value;
    });

    const obrasModule = items[0];
    const controlesCategory = obrasModule.categories[1];
    const orcamentosFeature = controlesCategory.features[0];

    component.selectFeature(obrasModule, controlesCategory, orcamentosFeature);

    expect(windowOpenSpy).toHaveBeenCalledOnce();
    expect(windowOpenSpy).toHaveBeenCalledWith(
      '/hub/obras/planilha-orcamentos',
      '_blank',
      'noopener,noreferrer',
    );

    expect(selected).toBeNull();

    subscription.unsubscribe();
  });

  it('mantém a navegação da rota pai pelo itemSelected', () => {
    let selected: DrxSidebarSelection | null = null;

    const subscription = component.itemSelected.subscribe((value) => {
      selected = value;
    });

    const financeiroModule = items[1];

    component.toggleModule(financeiroModule);

    expect(selected).toEqual({
      module: financeiroModule,
      category: null,
      feature: null,
      route: '/hub/financeiro',
    });

    subscription.unsubscribe();
  });

  it('não abre uma funcionalidade desabilitada', () => {
    const windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    const obrasModule = items[0];
    const controlesCategory = obrasModule.categories[1];
    const orcamentosFeature = {
      ...controlesCategory.features[0],
      disabled: true,
    };

    component.selectFeature(obrasModule, controlesCategory, orcamentosFeature);

    expect(windowOpenSpy).not.toHaveBeenCalled();
  });

  it('não abre uma funcionalidade sem rota válida', () => {
    const windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    const obrasModule = items[0];
    const controlesCategory = obrasModule.categories[1];
    const orcamentosFeature = {
      ...controlesCategory.features[0],
      route: '',
    };

    component.selectFeature(obrasModule, controlesCategory, orcamentosFeature);

    expect(windowOpenSpy).not.toHaveBeenCalled();
  });
});

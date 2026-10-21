import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import {
  DrxSidebarActivePath,
  DrxSidebarCategory,
  DrxSidebarFeature,
  DrxSidebarModule,
  DrxSidebarSelection,
} from './drx-sidebar.models';
import { HubIconComponent } from '../icons/hub-icon.component';

@Component({
  selector: 'drx-sidebar',
  standalone: true,
  imports: [NgTemplateOutlet, HubIconComponent],
  templateUrl: './drx-sidebar.html',
  styleUrl: './drx-sidebar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-collapsed]': 'collapsed()',
  },
})
export class DrxSidebarComponent {
  readonly items = input.required<readonly DrxSidebarModule[]>();
  readonly currentRoute = input('');
  readonly collapsed = input(false);

  readonly logoSrc = input('');
  readonly compactLogoSrc = input('');
  readonly logoAlt = input('Daruix Hub');
  /** @deprecated O logout agora pertence ao menu do header. Mantido por compatibilidade. */
  readonly logoutLabel = input('Sair');

  /**
   * Template opcional para renderizar os ícones do consumidor.
   * Contexto: { $implicit: iconName, label: itemLabel }.
   */
  readonly iconTemplate = input<TemplateRef<{ $implicit: string; label: string }> | null>(null);

  readonly brandSelected = output<void>();
  readonly itemSelected = output<DrxSidebarSelection>();
  /** @deprecated O logout agora pertence ao menu do header. Mantido por compatibilidade. */
  readonly logoutSelected = output<void>();

  readonly expandedModuleId = signal<string | null>(null);
  readonly expandedCategoryId = signal<string | null>(null);
  readonly flyoutModuleId = signal<string | null>(null);

  readonly activePath = computed<DrxSidebarActivePath | null>(() =>
    this.findActivePath(this.items(), this.currentRoute()),
  );

  readonly activeModuleId = computed(() => this.activePath()?.module.id ?? null);

  readonly activeCategoryId = computed(() => this.activePath()?.category?.id ?? null);

  readonly activeFeatureId = computed(() => this.activePath()?.feature?.id ?? null);

  readonly flyoutModule = computed(() => {
    const id = this.flyoutModuleId();
    return this.items().find((module) => module.id === id) ?? null;
  });

  constructor() {
    effect(() => {
      // A leitura dessas entradas faz a árvore ser resincronizada apenas
      // quando a URL ou o catálogo mudar, sem desfazer cliques do usuário.
      this.currentRoute();
      this.items();

      const path = this.activePath();

      this.expandedModuleId.set(path?.module.id ?? null);
      this.expandedCategoryId.set(path?.category?.id ?? null);
      this.flyoutModuleId.set(null);
    });

    effect(() => {
      if (!this.collapsed()) {
        this.flyoutModuleId.set(null);
      }
    });
  }

  selectBrand(): void {
    this.closeFlyout();
    this.brandSelected.emit();
  }

  toggleModule(module: DrxSidebarModule): void {
    if (module.categories.length === 0 && module.route) {
      this.emitSelection(module, null, null, module.route);
      return;
    }

    if (this.collapsed()) {
      this.flyoutModuleId.update((current) => (current === module.id ? null : module.id));

      this.expandedModuleId.set(module.id);
      this.expandedCategoryId.set(
        this.activeModuleId() === module.id ? this.activeCategoryId() : null,
      );
      return;
    }

    const willOpen = this.expandedModuleId() !== module.id;
    this.expandedModuleId.set(willOpen ? module.id : null);

    this.expandedCategoryId.set(
      willOpen && this.activeModuleId() === module.id ? this.activeCategoryId() : null,
    );
  }

  toggleCategory(module: DrxSidebarModule, category: DrxSidebarCategory): void {
    this.expandedModuleId.set(module.id);
    this.expandedCategoryId.update((current) => (current === category.id ? null : category.id));
  }

  selectFeature(
    module: DrxSidebarModule,
    category: DrxSidebarCategory,
    feature: DrxSidebarFeature,
  ): void {
    if (feature.disabled || !feature.route?.trim()) {
      return;
    }

    this.closeFlyout();

    window.open(feature.route, '_blank', 'noopener,noreferrer');
  }

  isModuleExpanded(module: DrxSidebarModule): boolean {
    return this.expandedModuleId() === module.id;
  }

  isCategoryExpanded(category: DrxSidebarCategory): boolean {
    return this.expandedCategoryId() === category.id;
  }

  isModuleActive(module: DrxSidebarModule): boolean {
    return this.activeModuleId() === module.id;
  }

  isFeatureActive(feature: DrxSidebarFeature): boolean {
    return this.activeFeatureId() === feature.id;
  }

  openFlyout(module: DrxSidebarModule): void {
    if (!this.collapsed() || module.categories.length === 0) {
      return;
    }

    this.flyoutModuleId.set(module.id);
    this.expandedModuleId.set(module.id);
    this.expandedCategoryId.set(
      this.activeModuleId() === module.id ? this.activeCategoryId() : null,
    );
  }

  closeFlyout(): void {
    this.flyoutModuleId.set(null);
  }

  trackModule(_: number, module: DrxSidebarModule): string {
    return module.id;
  }

  trackCategory(_: number, category: DrxSidebarCategory): string {
    return category.id;
  }

  trackFeature(_: number, feature: DrxSidebarFeature): string {
    return feature.id;
  }

  private emitSelection(
    module: DrxSidebarModule,
    category: DrxSidebarCategory | null,
    feature: DrxSidebarFeature | null,
    route: string,
  ): void {
    this.closeFlyout();
    this.itemSelected.emit({ module, category, feature, route });
  }

  private findActivePath(
    modules: readonly DrxSidebarModule[],
    currentRoute: string,
  ): DrxSidebarActivePath | null {
    const current = this.normalizeRoute(currentRoute);
    const candidates: Array<DrxSidebarActivePath & { normalizedRoute: string }> = [];

    for (const module of modules) {
      if (module.route && this.routeMatches(current, module.route)) {
        candidates.push({
          module,
          category: null,
          feature: null,
          normalizedRoute: this.normalizeRoute(module.route),
        });
      }

      for (const category of module.categories) {
        for (const feature of category.features) {
          if (this.routeMatches(current, feature.route)) {
            candidates.push({
              module,
              category,
              feature,
              normalizedRoute: this.normalizeRoute(feature.route),
            });
          }
        }
      }
    }

    candidates.sort((left, right) => right.normalizedRoute.length - left.normalizedRoute.length);

    const selected = candidates[0];

    if (!selected) {
      return null;
    }

    return {
      module: selected.module,
      category: selected.category,
      feature: selected.feature,
    };
  }

  private routeMatches(currentRoute: string, targetRoute: string): boolean {
    const target = this.normalizeRoute(targetRoute);

    return currentRoute === target || currentRoute.startsWith(`${target}/`);
  }

  private normalizeRoute(route: string): string {
    if (!route) {
      return '/';
    }

    const cleanRoute = route.split('?')[0].split('#')[0].replace(/\/+$/, '');

    return cleanRoute || '/';
  }
}

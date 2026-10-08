import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type {
  FormValueControl,
  ValidationError,
  WithOptionalFieldTree,
} from '@angular/forms/signals';
import {
  catchError,
  debounce,
  distinctUntilChanged,
  finalize,
  map,
  merge,
  type Observable,
  of,
  Subject,
  switchMap,
  take,
  timer,
} from 'rxjs';

import type {
  DrxAutocompleteDisplay,
  DrxAutocompleteIdentifier,
  DrxAutocompletePage,
  DrxAutocompleteSearch,
  DrxAutocompleteSearchResult,
} from './autocomplete.types';

interface AutocompleteRequest {
  term: string;
  page: number;
  append: boolean;
}

interface AutocompleteResponse<T> {
  request: AutocompleteRequest;
  page: DrxAutocompletePage<T>;
  failed: boolean;
}

let autocompleteSequence = 0;

@Component({
  selector: 'drx-autocomplete',
  standalone: true,
  templateUrl: './autocomplete.component.html',
  styleUrl: './autocomplete.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrxAutocompleteComponent<T> implements FormValueControl<T | null> {
  private readonly destroyRef = inject(DestroyRef);

  /* FormValueControl */
  readonly value = model<T | null>(null);
  readonly disabled = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly WithOptionalFieldTree<ValidationError>[]>([]);
  readonly touch = output<void>();

  private readonly hasBeenTouched = signal(false);
  private readonly hasFocus = signal(false);

  protected readonly showValidation = computed(() => this.hasBeenTouched() && this.invalid());

  /* API pública */
  readonly label = input('Buscar');
  readonly placeholder = input('Digite para buscar...');
  readonly hint = input('');

  /* `minLength` pertence ao contrato de FormValueControl. */
  readonly minimumSearchLength = input<number>(3);
  readonly debounceMs = input<number>(300);
  readonly pageSize = input<number>(20);
  readonly loadMoreThreshold = input<number>(64);
  readonly maxDropdownHeight = input<number>(280);
  readonly dropdownGap = input<number>(6);
  readonly viewportPadding = input<number>(8);

  readonly emptyText = input('Nenhum resultado encontrado.');
  readonly loadingText = input('Buscando...');
  readonly loadingMoreText = input('Carregando mais resultados...');
  readonly loadMoreErrorText = input('Não foi possível carregar mais resultados.');
  readonly retryText = input('Tentar novamente');
  readonly errorText = input('Não foi possível realizar a busca.');
  readonly clearable = input(true);
  readonly allowFreeText = input(false);

  readonly search = input.required<DrxAutocompleteSearch<T>>();
  readonly displayWith = input<DrxAutocompleteDisplay<T>>((item) => String(item));
  readonly secondaryText = input<DrxAutocompleteDisplay<T>>(() => '');
  readonly identifyBy = input<DrxAutocompleteIdentifier<T>>((item) => String(item));

  readonly selected = output<T>();
  readonly cleared = output<void>();
  readonly freeTextChange = output<string>();
  readonly searchFailed = output<unknown>();

  /* Estado interno */
  protected readonly results = signal<readonly T[]>([]);
  protected readonly loading = signal(false);
  protected readonly loadingMore = signal(false);
  protected readonly hasMore = signal(false);
  protected readonly currentPage = signal(0);
  protected readonly opened = signal(false);
  protected readonly searchError = signal<string | null>(null);
  protected readonly loadMoreError = signal<string | null>(null);
  protected readonly activeIndex = signal(-1);

  protected readonly inputId = `drx-autocomplete-${autocompleteSequence++}`;
  protected readonly listboxId = `${this.inputId}-listbox`;

  protected readonly query = linkedSignal(() => {
    const selectedValue = this.value();
    return selectedValue ? this.displayWith()(selectedValue) : '';
  });

  private readonly inputElement = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly dropdownElement = viewChild<ElementRef<HTMLElement>>('dropdown');
  private readonly searchTerms$ = new Subject<string>();
  private readonly nextPage$ = new Subject<void>();

  private overlayFrame: number | null = null;
  private viewportListenersAttached = false;
  private popoverOpened = false;
  private portaledDropdown: HTMLElement | null = null;
  private dropdownOriginParent: Node | null = null;
  private dropdownOriginNextSibling: ChildNode | null = null;

  private readonly handleViewportChange = (): void => {
    if (this.opened()) {
      this.scheduleDropdownPosition();
    }
  };

  constructor() {
    this.configureSearch();

    this.destroyRef.onDestroy(() => {
      this.detachViewportListeners();
      this.cancelScheduledDropdownPosition();
      this.hideDropdownPopover(false);
    });
  }

  focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }

  reset(): void {
    this.hasBeenTouched.set(false);
    this.hasFocus.set(false);

    this.value.set(null);
    this.query.set('');

    this.resetSearchState();

    this.searchTerms$.next('');
  }

  protected handleInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const term = inputElement.value;
    const previousTerm = this.query().trim();
    const normalizedTerm = term.trim();
    const termChanged = normalizedTerm !== previousTerm;

    this.searchError.set(null);
    this.loadMoreError.set(null);

    const selectedValue = this.value();
    if (selectedValue && term !== this.displayWith()(selectedValue)) {
      this.value.set(null);
      this.cleared.emit();
    }

    // Define a query depois de limpar um valor previamente selecionado.
    // Assim o linkedSignal não sobrescreve o texto livre digitado.
    this.query.set(term);

    if (this.allowFreeText()) {
      this.freeTextChange.emit(term);
    }

    if (!this.hasMinimumSearchLength(term)) {
      this.resetSearchState();
    } else {
      this.setDropdownOpen(true);

      if (termChanged) {
        this.results.set([]);
        this.loading.set(false);
        this.loadingMore.set(false);
        this.hasMore.set(false);
        this.currentPage.set(0);
        this.activeIndex.set(-1);
      }
    }

    this.searchTerms$.next(term);
  }

  protected handleFocus(): void {
    this.hasFocus.set(true);

    if (
      this.hasMinimumSearchLength(this.query()) &&
      (this.results().length > 0 || this.searchError() || this.currentPage() > 0)
    ) {
      this.setDropdownOpen(true);
    }
  }

  protected handleBlur(): void {
    this.hasBeenTouched.set(true);
    this.hasFocus.set(false);

    this.touch.emit();

    setTimeout(() => {
      if (!this.hasFocus()) {
        this.setDropdownOpen(false);
      }
    }, 120);
  }

  protected handleKeydown(event: KeyboardEvent): void {
    const options = this.results();

    if (event.key === 'Escape') {
      event.preventDefault();
      this.setDropdownOpen(false);
      return;
    }

    if (!this.opened() || options.length === 0) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();

        const isLastOption = this.activeIndex() >= options.length - 1;
        if (isLastOption && this.hasMore()) {
          this.requestNextPage();
          return;
        }

        this.activeIndex.update((index) => (index + 1) % options.length);
        break;
      }

      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.update((index) => (index <= 0 ? options.length - 1 : index - 1));
        break;

      case 'Enter': {
        event.preventDefault();
        const option = options[this.activeIndex()];

        if (option) {
          this.selectOption(option);
        }
        break;
      }
    }
  }

  protected handleResultsScroll(event: Event): void {
    const element = event.currentTarget as HTMLElement;
    const remainingScroll = element.scrollHeight - element.scrollTop - element.clientHeight;

    if (remainingScroll <= Math.max(0, this.loadMoreThreshold())) {
      this.requestNextPage();
    }
  }

  protected retryLoadMore(event: PointerEvent): void {
    event.preventDefault();
    this.requestNextPage();
  }

  protected selectOption(option: T, event?: PointerEvent): void {
    event?.preventDefault();

    this.value.set(option);
    this.query.set(this.displayWith()(option));
    this.resetSearchState();
    this.selected.emit(option);
  }

  protected clear(event: PointerEvent): void {
    event.preventDefault();
    this.reset();
    this.cleared.emit();

    if (this.allowFreeText()) {
      this.freeTextChange.emit('');
    }

    this.focus();
  }

  protected setActiveIndex(index: number): void {
    this.activeIndex.set(index);
  }

  protected optionIdentifier(option: T): string | number {
    return this.identifyBy()(option);
  }

  protected activeOptionId(): string | null {
    const index = this.activeIndex();
    return index >= 0 ? `${this.inputId}-option-${index}` : null;
  }

  protected remainingCharacters(): number {
    return Math.max(this.minimumSearchLength() - this.query().trim().length, 0);
  }

  private configureSearch(): void {
    const initialSearch$ = this.searchTerms$.pipe(
      map((term) => term.trim()),
      distinctUntilChanged(),
      debounce(() => timer(Math.max(0, this.debounceMs()))),
      map(
        (term): AutocompleteRequest => ({
          term,
          page: 1,
          append: false,
        }),
      ),
    );

    const nextPageSearch$ = this.nextPage$.pipe(
      map(
        (): AutocompleteRequest => ({
          term: this.query().trim(),
          page: this.currentPage() + 1,
          append: true,
        }),
      ),
    );

    merge(initialSearch$, nextPageSearch$)
      .pipe(
        switchMap((request) => this.executeSearch(request)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ request, page, failed }) => {
        const currentTerm = this.query().trim();
        if (request.term !== currentTerm) {
          return;
        }

        if (failed) {
          if (!request.append) {
            this.results.set([]);
            this.currentPage.set(0);
            this.hasMore.set(false);
            this.activeIndex.set(-1);

            this.setDropdownOpen(this.hasFocus() && this.hasMinimumSearchLength(currentTerm));
          }

          return;
        }

        const nextResults = request.append
          ? this.mergeUniqueResults(this.results(), page.items)
          : page.items;

        this.results.set(nextResults);
        this.currentPage.set(request.page);
        this.hasMore.set(page.hasMore);
        this.setDropdownOpen(this.hasFocus() && this.hasMinimumSearchLength(currentTerm));

        if (!request.append) {
          this.activeIndex.set(nextResults.length > 0 ? 0 : -1);
        }
      });
  }

  private executeSearch(request: AutocompleteRequest): Observable<AutocompleteResponse<T>> {
    if (!this.hasMinimumSearchLength(request.term)) {
      return of({
        request,
        page: this.emptyPage(),
        failed: false,
      });
    }

    if (request.append) {
      this.loadingMore.set(true);
      this.loadMoreError.set(null);
    } else {
      this.loading.set(true);
      this.searchError.set(null);
      this.loadMoreError.set(null);
      this.currentPage.set(0);
      this.hasMore.set(false);
    }

    return this.search()(request.term, request.page, this.normalizedPageSize()).pipe(
      take(1),
      map((result) => ({
        request,
        page: this.normalizeResult(result),
        failed: false,
      })),
      catchError((error: unknown) => {
        if (request.append) {
          this.loadMoreError.set(this.loadMoreErrorText());
        } else {
          this.searchError.set(this.errorText());
        }

        this.searchFailed.emit(error);
        return of({
          request,
          page: request.append
            ? {
                items: [],
                hasMore: true,
              }
            : this.emptyPage(),
          failed: true,
        });
      }),
      finalize(() => {
        if (request.append) {
          this.loadingMore.set(false);
        } else {
          this.loading.set(false);
        }
      }),
    );
  }

  private requestNextPage(): void {
    if (
      !this.hasMore() ||
      this.loading() ||
      this.loadingMore() ||
      !this.hasMinimumSearchLength(this.query())
    ) {
      return;
    }

    this.nextPage$.next();
  }

  private setDropdownOpen(open: boolean): void {
    if (open === this.opened()) {
      if (open) {
        this.scheduleDropdownPosition();
      }
      return;
    }

    if (!open) {
      // O popover precisa sair da top-layer antes do @if removê-lo do DOM.
      this.hideDropdownPopover();
      this.opened.set(false);
      this.detachViewportListeners();
      this.cancelScheduledDropdownPosition();
      return;
    }

    this.opened.set(true);
    this.attachViewportListeners();
    this.scheduleDropdownPosition();
  }

  private scheduleDropdownPosition(): void {
    this.cancelScheduledDropdownPosition();

    if (!this.opened() || typeof requestAnimationFrame === 'undefined') {
      return;
    }

    this.overlayFrame = requestAnimationFrame(() => {
      this.overlayFrame = null;
      this.positionDropdown();
    });
  }

  private cancelScheduledDropdownPosition(): void {
    if (this.overlayFrame === null || typeof cancelAnimationFrame === 'undefined') {
      return;
    }

    cancelAnimationFrame(this.overlayFrame);
    this.overlayFrame = null;
  }

  private positionDropdown(): void {
    if (!this.opened()) {
      return;
    }

    const input = this.inputElement()?.nativeElement;
    const dropdown = this.dropdownElement()?.nativeElement;

    if (!input || !dropdown) {
      return;
    }

    const rect = input.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = window.innerHeight;
    const padding = Math.max(0, this.viewportPadding());
    const gap = Math.max(0, this.dropdownGap());

    // Se o campo deixou completamente a viewport durante um scroll, o painel
    // não deve permanecer "solto" em outra posição da tela.
    const outsideViewport =
      rect.bottom <= 0 ||
      rect.top >= viewportHeight ||
      rect.right <= 0 ||
      rect.left >= viewportWidth;

    if (outsideViewport) {
      this.setDropdownOpen(false);
      return;
    }

    const configuredMaxHeight = Math.max(1, this.maxDropdownHeight());
    const availableBelow = Math.max(0, viewportHeight - rect.bottom - gap - padding);
    const availableAbove = Math.max(0, rect.top - gap - padding);
    const openAbove =
      availableBelow < Math.min(configuredMaxHeight, 160) && availableAbove > availableBelow;
    const availableHeight = openAbove ? availableAbove : availableBelow;
    const maxHeight = Math.max(1, Math.min(configuredMaxHeight, availableHeight));

    const maxWidth = Math.max(1, viewportWidth - padding * 2);
    const width = Math.min(rect.width, maxWidth);
    const maxLeft = Math.max(padding, viewportWidth - padding - width);
    const left = Math.min(Math.max(rect.left, padding), maxLeft);

    dropdown.style.left = `${Math.round(left)}px`;
    dropdown.style.width = `${Math.round(width)}px`;
    dropdown.style.maxHeight = `${Math.floor(maxHeight)}px`;
    dropdown.dataset['placement'] = openAbove ? 'top' : 'bottom';

    if (openAbove) {
      dropdown.style.top = 'auto';
      dropdown.style.bottom = `${Math.max(0, Math.round(viewportHeight - rect.top + gap))}px`;
    } else {
      dropdown.style.top = `${Math.max(0, Math.round(rect.bottom + gap))}px`;
      dropdown.style.bottom = 'auto';
    }

    this.showDropdownPopover(dropdown);
  }

  private attachViewportListeners(): void {
    if (this.viewportListenersAttached || typeof window === 'undefined') {
      return;
    }

    this.viewportListenersAttached = true;

    window.addEventListener('resize', this.handleViewportChange, { passive: true });
    document.addEventListener('scroll', this.handleViewportChange, {
      capture: true,
      passive: true,
    });

    window.visualViewport?.addEventListener('resize', this.handleViewportChange, { passive: true });
    window.visualViewport?.addEventListener('scroll', this.handleViewportChange, { passive: true });
  }

  private detachViewportListeners(): void {
    if (!this.viewportListenersAttached || typeof window === 'undefined') {
      return;
    }

    this.viewportListenersAttached = false;

    window.removeEventListener('resize', this.handleViewportChange);
    document.removeEventListener('scroll', this.handleViewportChange, true);
    window.visualViewport?.removeEventListener('resize', this.handleViewportChange);
    window.visualViewport?.removeEventListener('scroll', this.handleViewportChange);
  }

  private showDropdownPopover(element: HTMLElement): void {
    const popoverElement = element as HTMLElement & {
      showPopover?: () => void;
    };

    if (this.popoverOpened || this.portaledDropdown === element) {
      return;
    }

    if (typeof popoverElement.showPopover === 'function') {
      try {
        popoverElement.showPopover();
        this.popoverOpened = element.matches(':popover-open');
      } catch {
        this.popoverOpened = false;
      }
    }

    if (!this.popoverOpened) {
      this.attachDropdownToBody(element);
    }
  }

  private hideDropdownPopover(restorePortal = true): void {
    const element = (this.dropdownElement()?.nativeElement ?? this.portaledDropdown) as
      | (HTMLElement & { hidePopover?: () => void })
      | undefined;

    if (!element) {
      this.popoverOpened = false;
      return;
    }

    if (this.popoverOpened && typeof element.hidePopover === 'function') {
      try {
        element.hidePopover();
      } catch {
        // O elemento pode já ter sido removido da top-layer pelo navegador.
      }
    }

    this.popoverOpened = false;
    this.detachDropdownFromBody(restorePortal);
  }

  /**
   * Fallback para navegadores/webviews sem Popover API funcional.
   *
   * Mover somente o painel para o `body` elimina qualquer recorte causado por
   * `overflow`, `contain` ou `transform` em tabelas, cards, modais e drawers.
   * O elemento mantém os atributos de encapsulamento do Angular, portanto os
   * estilos e handlers do template continuam ativos.
   */
  private attachDropdownToBody(element: HTMLElement): void {
    if (typeof document === 'undefined' || this.portaledDropdown === element) {
      return;
    }

    this.dropdownOriginParent = element.parentNode;
    this.dropdownOriginNextSibling = element.nextSibling;
    // Sem isto, a regra nativa `[popover]:not(:popover-open) { display: none }`
    // pode manter o fallback invisível justamente quando `showPopover()` falha.
    element.removeAttribute('popover');
    document.body.appendChild(element);
    this.portaledDropdown = element;
  }

  private detachDropdownFromBody(restore: boolean): void {
    const element = this.portaledDropdown;

    if (!element) {
      return;
    }

    const parent = this.dropdownOriginParent;
    const nextSibling = this.dropdownOriginNextSibling;

    element.setAttribute('popover', 'manual');

    if (restore && parent && parent.isConnected) {
      if (nextSibling?.parentNode === parent) {
        parent.insertBefore(element, nextSibling);
      } else {
        parent.appendChild(element);
      }
    } else {
      element.remove();
    }

    this.portaledDropdown = null;
    this.dropdownOriginParent = null;
    this.dropdownOriginNextSibling = null;
  }

  private normalizeResult(result: DrxAutocompleteSearchResult<T>): DrxAutocompletePage<T> {
    if (Array.isArray(result)) {
      return {
        items: result,
        hasMore: false,
        total: result.length,
      };
    }

    const page = result as DrxAutocompletePage<T>;
    if (!page || !Array.isArray(page.items)) {
      throw new TypeError('A busca do autocomplete retornou um formato inválido.');
    }

    return page;
  }

  private mergeUniqueResults(current: readonly T[], incoming: readonly T[]): readonly T[] {
    const identifiers = new Set(current.map((item) => this.identifyBy()(item)));
    const uniqueIncoming = incoming.filter((item) => {
      const identifier = this.identifyBy()(item);

      if (identifiers.has(identifier)) {
        return false;
      }

      identifiers.add(identifier);
      return true;
    });

    return [...current, ...uniqueIncoming];
  }

  private resetSearchState(): void {
    this.results.set([]);
    this.loading.set(false);
    this.loadingMore.set(false);
    this.hasMore.set(false);
    this.currentPage.set(0);
    this.searchError.set(null);
    this.loadMoreError.set(null);
    this.activeIndex.set(-1);
    this.setDropdownOpen(false);
  }

  private hasMinimumSearchLength(term: string): boolean {
    return term.trim().length >= Math.max(0, this.minimumSearchLength());
  }

  private normalizedPageSize(): number {
    return Math.max(1, Math.trunc(this.pageSize()));
  }

  private emptyPage(): DrxAutocompletePage<T> {
    return {
      items: [],
      hasMore: false,
      total: 0,
    };
  }
}

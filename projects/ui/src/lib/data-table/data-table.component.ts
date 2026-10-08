import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounce, Subject, timer } from 'rxjs';

import { DrxBadgeComponent } from '../badge/badge.component';
import { ButtonComponent } from '../button/button.component';
import { DrxCalendarComponent } from '../calendar/calendar.component';
import { HubIconComponent } from '../icons/hub-icon.component';
import { InputComponent } from '../input/input.component';
import { DrxSelectComponent } from '../select/select.component';
import type {
  DrxTableAction,
  DrxTableColumn,
  DrxTableQuery,
  DrxTableRowAction,
  DrxTableSort,
  DrxDataTableMode,
  DrxTableKey,
} from './data-table.types';

interface FilterChange {
  key: string;
  value: string;
}

@Component({
  selector: 'drx-data-table',
  standalone: true,
  imports: [
    ButtonComponent,
    DrxBadgeComponent,
    DrxCalendarComponent,
    DrxSelectComponent,
    HubIconComponent,
    InputComponent,
  ],
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrxDataTableComponent<T> {
  private readonly destroyRef = inject(DestroyRef);

  readonly rows = input<readonly T[]>([]);
  readonly columns = input.required<readonly DrxTableColumn<T>[]>();
  readonly actions = input<readonly DrxTableAction<T>[]>([]);
  readonly rowKey = input<(row: T, index: number) => DrxTableKey>((_row, index) => index);

  readonly mode = input<DrxDataTableMode>('client');
  readonly loading = input(false);
  readonly total = input(0);
  readonly page = input(1);
  readonly pageSize = input(10);
  readonly pageSizeOptions = input<readonly number[]>([10, 20, 50]);
  readonly pagination = input(true);

  readonly search = input('');
  readonly filters = input<Readonly<Record<string, string>>>({});
  readonly sort = input<DrxTableSort | null>(null);

  readonly title = input('');
  readonly icon = input<string | null>(null);
  readonly searchable = input(true);
  readonly columnFilters = input(true);
  readonly searchPlaceholder = input('Pesquisar...');
  readonly emptyText = input('Nenhum registro encontrado.');
  readonly loadingText = input('Carregando...');
  readonly searchDebounceMs = input(350);

  readonly primaryActionLabel = input('');
  readonly primaryActionIcon = input<string | null>(null);
  readonly primaryActionDisabled = input(false);

  readonly queryChange = output<DrxTableQuery>();
  readonly rowAction = output<DrxTableRowAction<T>>();
  readonly primaryAction = output<void>();

  protected readonly currentSearch = linkedSignal(() => this.search());
  protected readonly currentFilters = linkedSignal<Readonly<Record<string, string>>>(() => ({
    ...this.filters(),
  }));
  protected readonly currentSort = linkedSignal<DrxTableSort | null>(() => this.sort());
  protected readonly currentPage = linkedSignal(() => this.page());
  protected readonly currentPageSize = linkedSignal(() => this.pageSize());

  private readonly searchChanges = new Subject<string>();
  private readonly filterChanges = new Subject<FilterChange>();

  protected readonly clientFilteredRows = computed(() => {
    let result = [...this.rows()];
    const search = this.normalize(this.currentSearch());
    const filters = this.currentFilters();

    if (search) {
      const searchableColumns = this.columns().filter((column) => column.searchable !== false);

      result = result.filter((row) =>
        searchableColumns.some((column) =>
          this.normalize(this.displayValue(row, column)).includes(search),
        ),
      );
    }

    for (const [key, rawValue] of Object.entries(filters)) {
      const value = this.normalize(rawValue);

      if (!value) {
        continue;
      }

      const column = this.columns().find((item) => item.key === key);

      if (!column) {
        continue;
      }

      result = result.filter((row) => {
        const cell = this.normalize(String(column.value(row) ?? ''));
        const filterType = column.filter?.type ?? 'text';

        return filterType === 'text' ? cell.includes(value) : cell === value;
      });
    }

    const sort = this.currentSort();

    if (sort) {
      const column = this.columns().find((item) => item.key === sort.key);

      if (column) {
        result.sort((left, right) => {
          const leftValue = column.value(left);
          const rightValue = column.value(right);
          const comparison = this.compareValues(leftValue, rightValue);

          return sort.direction === 'asc' ? comparison : comparison * -1;
        });
      }
    }

    return result;
  });

  protected readonly effectiveTotal = computed(() =>
    this.mode() === 'client' ? this.clientFilteredRows().length : this.total(),
  );

  protected readonly pageSizeSelectOptions = computed(() =>
    this.pageSizeOptions().map((size) => ({
      value: String(size),
      label: String(size),
    })),
  );

  protected readonly totalPages = computed(() =>
    Math.max(Math.ceil(this.effectiveTotal() / this.currentPageSize()), 1),
  );

  protected readonly displayedRows = computed(() => {
    if (this.mode() === 'server') {
      return this.rows();
    }

    if (!this.pagination()) {
      return this.clientFilteredRows();
    }

    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.currentPageSize();

    return this.clientFilteredRows().slice(start, start + this.currentPageSize());
  });

  protected readonly rangeStart = computed(() => {
    if (!this.effectiveTotal()) {
      return 0;
    }

    return (this.currentPage() - 1) * this.currentPageSize() + 1;
  });

  protected readonly rangeEnd = computed(() =>
    Math.min(this.currentPage() * this.currentPageSize(), this.effectiveTotal()),
  );

  constructor() {
    this.searchChanges
      .pipe(
        debounce(() => timer(this.searchDebounceMs())),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((value) => {
        this.currentSearch.set(value);
        this.currentPage.set(1);
        this.emitQuery();
      });

    this.filterChanges
      .pipe(
        debounce(() => timer(this.searchDebounceMs())),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ key, value }) => {
        this.applyFilter(key, value);
      });
  }

  protected onSearchChange(value: string): void {
    this.searchChanges.next(value);
  }

  protected onFilterChange(column: DrxTableColumn<T>, value: string): void {
    if ((column.filter?.type ?? 'text') === 'text') {
      this.filterChanges.next({ key: column.key, value });
      return;
    }

    this.applyFilter(column.key, value);
  }

  protected filterValue(key: string): string {
    return this.currentFilters()[key] ?? '';
  }

  protected toggleSort(column: DrxTableColumn<T>): void {
    if (!column.sortable) {
      return;
    }

    const current = this.currentSort();
    let next: DrxTableSort;

    if (!current || current.key !== column.key) {
      next = { key: column.key, direction: 'asc' };
    } else {
      next = {
        key: column.key,
        direction: current.direction === 'asc' ? 'desc' : 'asc',
      };
    }

    this.currentSort.set(next);
    this.currentPage.set(1);
    this.emitQuery();
  }

  protected sortIndicator(column: DrxTableColumn<T>): string {
    const sort = this.currentSort();

    if (!sort || sort.key !== column.key) {
      return '';
    }

    return sort.direction === 'asc' ? '▲' : '▼';
  }

  protected goToPreviousPage(): void {
    if (this.currentPage() <= 1) {
      return;
    }

    this.currentPage.update((page) => page - 1);
    this.emitQuery();
  }

  protected goToNextPage(): void {
    if (this.currentPage() >= this.totalPages()) {
      return;
    }

    this.currentPage.update((page) => page + 1);
    this.emitQuery();
  }

  protected onPageSizeChange(value: string): void {
    const pageSize = Number(value);

    if (!Number.isFinite(pageSize) || pageSize <= 0) {
      return;
    }

    this.currentPageSize.set(pageSize);
    this.currentPage.set(1);
    this.emitQuery();
  }

  protected displayValue(row: T, column: DrxTableColumn<T>): string {
    if (column.display) {
      return column.display(row);
    }

    const value = column.value(row);
    return value === null || value === undefined || value === '' ? '-' : String(value);
  }

  protected badgeConfig(row: T, column: DrxTableColumn<T>) {
    return column.badge?.(row) ?? null;
  }

  protected isActionHidden(action: DrxTableAction<T>, row: T): boolean {
    return action.hidden?.(row) ?? false;
  }

  protected isActionDisabled(action: DrxTableAction<T>, row: T): boolean {
    return action.disabled?.(row) ?? false;
  }

  protected emitRowAction(action: DrxTableAction<T>, row: T): void {
    if (this.isActionDisabled(action, row)) {
      return;
    }

    this.rowAction.emit({ action, row });
  }

  protected alignClass(column: DrxTableColumn<T>): string {
    return `drx-data-table__cell--${column.align ?? 'left'}`;
  }

  private applyFilter(key: string, value: string): void {
    const filters = { ...this.currentFilters() };

    if (value.trim()) {
      filters[key] = value;
    } else {
      delete filters[key];
    }

    this.currentFilters.set(filters);
    this.currentPage.set(1);
    this.emitQuery();
  }

  private emitQuery(): void {
    this.queryChange.emit({
      search: this.currentSearch().trim(),
      page: this.currentPage(),
      pageSize: this.currentPageSize(),
      filters: this.currentFilters(),
      sort: this.currentSort(),
    });
  }

  private normalize(value: unknown): string {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLocaleLowerCase('pt-BR');
  }

  private compareValues(left: unknown, right: unknown): number {
    if (left === right) {
      return 0;
    }

    if (left === null || left === undefined) {
      return -1;
    }

    if (right === null || right === undefined) {
      return 1;
    }

    if (typeof left === 'number' && typeof right === 'number') {
      return left - right;
    }

    return String(left).localeCompare(String(right), 'pt-BR', {
      numeric: true,
      sensitivity: 'base',
    });
  }
}

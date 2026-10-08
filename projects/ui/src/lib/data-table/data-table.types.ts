import type { DrxBadgeConfig } from '../badge/badge.component';
import type { DrxSelectOption } from '../select/select.types';
import type {
  DrxTableAction,
  DrxTableAlign,
  DrxTableColumnBase,
  DrxTableKey,
} from '../table/table.types';

export type {
  DrxTableAction,
  DrxTableAlign,
  DrxTableColumnBase,
  DrxTableKey,
} from '../table/table.types';

export type DrxDataTableMode = 'client' | 'server';
export type DrxTableSortDirection = 'asc' | 'desc';
export type DrxTableFilterType = 'text' | 'select' | 'date';

export interface DrxTableFilterConfig {
  type?: DrxTableFilterType;
  placeholder?: string;
  options?: readonly DrxSelectOption[];
}

export interface DrxTableColumn<T> extends DrxTableColumnBase<T> {
  badge?: (row: T) => DrxBadgeConfig | null;
  searchable?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  filter?: DrxTableFilterConfig;
}

export interface DrxTableSort {
  key: string;
  direction: DrxTableSortDirection;
}

export interface DrxTableQuery {
  search: string;
  page: number;
  pageSize: number;
  filters: Readonly<Record<string, string>>;
  sort: DrxTableSort | null;
}

export interface DrxTableRowAction<T> {
  action: DrxTableAction<T>;
  row: T;
}

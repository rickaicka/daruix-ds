import type { TemplateRef } from '@angular/core';

import type { DrxTableColumnBase, DrxTableKey } from '../table/table.types';

export type DrxEditableTableKey = DrxTableKey;
export type DrxEditableTableEditor =
  | 'text'
  | 'number'
  | 'date'
  | 'readonly'
  | 'none';
export type DrxEditableDuplicateStrategy =
  | 'allow'
  | 'reject'
  | 'replace'
  | 'merge';
export type DrxEditableResponsiveLayout = 'scroll' | 'stack';
export type DrxEditableCommitMode =
  | 'inserted'
  | 'updated'
  | 'replaced'
  | 'merged';

export type DrxEditableValidationErrors = Readonly<
  Record<string, string | readonly string[]>
>;

export interface DrxEditableTableColumn<
  T,
  D extends object,
> extends DrxTableColumnBase<T> {
  editor?: DrxEditableTableEditor;
  draftField?: keyof D & string;
  draftValue?: (draft: D) => unknown;
  inputType?: string;
  inputMode?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number | 'any';
}

export interface DrxEditableCellContext<T, D extends object> {
  $implicit: T;
  row: T;
  column: DrxEditableTableColumn<T, D>;
}

export interface DrxEditableEditorContext<T, D extends object> {
  $implicit: D;
  draft: D;
  column: DrxEditableTableColumn<T, D>;
  errors: readonly string[];
  patch: (changes: Partial<D>) => void;
}

export interface DrxEditableRowContext<T> {
  $implicit: T;
  row: T;
  columnCount: number;
}

export interface DrxEditableRowChanged<T> {
  previous: T;
  current: T;
  index: number;
}

export interface DrxEditableRowRemoved<T> {
  row: T;
  index: number;
}

export interface DrxEditableCommitResult<T> {
  row: T;
  mode: DrxEditableCommitMode;
  index: number;
}

export interface DrxEditableDuplicateEvent<T, D extends object> {
  existing: T;
  draft: D;
  strategy: DrxEditableDuplicateStrategy;
}

export interface DrxEditableCellDefinition<T, D extends object> {
  columnKey: string;
  template: TemplateRef<DrxEditableCellContext<T, D>>;
}

export interface DrxEditableEditorDefinition<T, D extends object> {
  columnKey: string;
  template: TemplateRef<DrxEditableEditorContext<T, D>>;
}

/** Linhas de consulta: não participam de rows, edição, duplicidade ou payloads. */
export interface DrxEditableTreeNode {
  /** Chave estável e única entre irmãos; números e strings são distintos. */
  key: DrxEditableTableKey;
  label: string;
  cells: Readonly<Record<string, unknown>>;
  data?: unknown;
  state?: string | null;
  children?: readonly DrxEditableTreeNode[];
  /** Permite expandir antes de carregar os filhos. */
  expandable?: boolean;
  /** Carregamento, lista vazia ou erro fornecido pela tela. */
  status?: string;
}

export interface DrxEditableRowExpansion<T> {
  row: T;
  expanded: boolean;
}

export interface DrxEditableTreeExpansion<T> extends DrxEditableRowExpansion<T> {
  node: DrxEditableTreeNode;
  path: readonly DrxEditableTableKey[];
}

export interface DrxEditableTreeCellContext<T> {
  $implicit: DrxEditableTreeNode;
  node: DrxEditableTreeNode;
  row: T;
  depth: number;
  columnKey: string;
}

export interface DrxEditableVisibleTreeNode {
  node: DrxEditableTreeNode;
  path: readonly DrxEditableTableKey[];
  key: string;
  depth: number;
}

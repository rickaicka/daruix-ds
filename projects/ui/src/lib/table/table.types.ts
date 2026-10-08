export type DrxTableKey = string | number;
export type DrxTableAlign = 'left' | 'center' | 'right';

/** Contrato visual compartilhado pelas tabelas de consulta e de edição. */
export interface DrxTableColumnBase<T> {
  key: string;
  label: string;
  value: (row: T) => unknown;
  display?: (row: T) => string;
  width?: string;
  align?: DrxTableAlign;
}

export interface DrxTableAction<T> {
  id: string;
  label: string;
  icon?: string;
  disabled?: (row: T) => boolean;
  hidden?: (row: T) => boolean;
}

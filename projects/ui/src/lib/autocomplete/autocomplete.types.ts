import type { Observable } from 'rxjs';

export interface DrxAutocompletePage<T> {
  items: readonly T[];
  hasMore: boolean;
  total?: number;
}

export type DrxAutocompleteSearchResult<T> = readonly T[] | DrxAutocompletePage<T>;

/**
 * `page` começa em 1. Implementações antigas podem ignorar `page` e
 * `pageSize` e continuar retornando apenas um array.
 */
export type DrxAutocompleteSearch<T> = (
  term: string,
  page: number,
  pageSize: number,
) => Observable<DrxAutocompleteSearchResult<T>>;

export type DrxAutocompleteDisplay<T> = (item: T) => string;

export type DrxAutocompleteIdentifier<T> = (item: T) => string | number;

export type SortDirection = 'asc' | 'desc';

export interface SortSpec {
  key: string;
  direction: SortDirection;
}

export interface FilterSpec {
  key: string;
  values: string[];
}

export interface ListQuery {
  search?: string;
  filters?: FilterSpec[];
  sort?: SortSpec | null;
  page?: number;
  pageSize?: number;
}

export interface Page<T> {
  rows: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const DEFAULT_PAGE_SIZE = 25;

export function clampPage(page: number, total: number, pageSize: number): number {
  if (total <= 0) return 1;
  if (!Number.isFinite(page) || page < 1) return 1;

  const lastPage = pageSize > 0 ? Math.ceil(total / pageSize) : 1;
  return Math.min(Math.floor(page), lastPage);
}

export function toQueryString(query: ListQuery): string {
  const params = new URLSearchParams();

  if (query.search) params.set('search', query.search);

  for (const filter of query.filters ?? []) {
    if (!filter.key) continue;
    for (const value of filter.values) {
      if (value !== '') params.append(`filter.${filter.key}`, value);
    }
  }

  if (query.sort && query.sort.key) {
    params.set('sort', query.sort.key);
    params.set('sortDir', query.sort.direction);
  }

  if (query.page !== undefined) params.set('page', String(query.page));
  if (query.pageSize !== undefined) params.set('pageSize', String(query.pageSize));

  return params.toString();
}

function parseCount(raw: string | null): number | undefined {
  if (raw === null || !/^\d+$/.test(raw)) return undefined;

  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : undefined;
}

export function fromQueryString(input: string): ListQuery {
  const params = new URLSearchParams(input.startsWith('?') ? input.slice(1) : input);
  const query: ListQuery = {};

  const search = params.get('search');
  if (search) query.search = search;

  const filters = new Map<string, string[]>();
  for (const [key, value] of params) {
    if (!key.startsWith('filter.')) continue;

    const filterKey = key.slice('filter.'.length);
    if (!filterKey || value === '') continue;

    const values = filters.get(filterKey) ?? [];
    values.push(value);
    filters.set(filterKey, values);
  }
  if (filters.size > 0) {
    query.filters = [...filters].map(([key, values]) => ({ key, values }));
  }

  const sortKey = params.get('sort');
  if (sortKey) {
    query.sort = {
      key: sortKey,
      direction: params.get('sortDir') === 'desc' ? 'desc' : 'asc'
    };
  }

  const page = parseCount(params.get('page'));
  if (page !== undefined) query.page = page;

  const pageSize = parseCount(params.get('pageSize'));
  if (pageSize !== undefined) query.pageSize = pageSize;

  return query;
}

export type DataViewErrorCode = 'invalid_version' | 'invalid_payload';

export class DataViewError extends Error {
  readonly code: DataViewErrorCode;

  constructor(code: DataViewErrorCode, message: string) {
    super(message);
    this.name = 'DataViewError';
    this.code = code;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseCountValue(value: unknown): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new DataViewError('invalid_payload', 'Saved view page values must be non-negative integers.');
  }
  return value;
}

function parseQuery(input: unknown): ListQuery {
  if (!isRecord(input)) {
    throw new DataViewError('invalid_payload', 'Saved view query must be an object.');
  }

  const query: ListQuery = {};

  if (input.search !== undefined) {
    if (typeof input.search !== 'string') {
      throw new DataViewError('invalid_payload', 'Saved view search must be a string.');
    }
    if (input.search.trim() !== '') query.search = input.search;
  }

  if (input.filters !== undefined) {
    if (!Array.isArray(input.filters)) {
      throw new DataViewError('invalid_payload', 'Saved view filters must be an array.');
    }

    const filters = input.filters.map((entry) => {
      if (
        !isRecord(entry) ||
        typeof entry.key !== 'string' ||
        entry.key === '' ||
        !Array.isArray(entry.values) ||
        entry.values.some((value) => typeof value !== 'string')
      ) {
        throw new DataViewError('invalid_payload', 'Saved view filter is malformed.');
      }
      return { key: entry.key, values: [...entry.values] as string[] };
    });

    if (filters.length > 0) query.filters = filters;
  }

  if (input.sort !== undefined && input.sort !== null) {
    if (
      !isRecord(input.sort) ||
      typeof input.sort.key !== 'string' ||
      input.sort.key === '' ||
      (input.sort.direction !== 'asc' && input.sort.direction !== 'desc')
    ) {
      throw new DataViewError('invalid_payload', 'Saved view sort is malformed.');
    }
    query.sort = { key: input.sort.key, direction: input.sort.direction };
  }

  const page = parseCountValue(input.page);
  if (page !== undefined) query.page = page;

  const pageSize = parseCountValue(input.pageSize);
  if (pageSize !== undefined) query.pageSize = pageSize;

  return query;
}

export interface SavedView {
  version: 1;
  name: string;
  query: ListQuery;
}

export function toSavedView(name: string, query: ListQuery): SavedView {
  return { version: 1, name, query };
}

export function fromSavedView(json: string): SavedView {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new DataViewError('invalid_payload', 'Saved view is not valid JSON.');
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new DataViewError('invalid_payload', 'Saved view must be an object.');
  }

  const record = parsed as Record<string, unknown>;
  if (record.version !== 1) {
    throw new DataViewError('invalid_version', 'Saved view version must be 1.');
  }

  if (typeof record.name !== 'string' || record.name.trim() === '') {
    throw new DataViewError('invalid_payload', 'Saved view name is required.');
  }

  return {
    version: 1,
    name: record.name,
    query: parseQuery(record.query)
  };
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);

  if (typeof value === 'object' && value !== null) {
    const record = value as Record<string, unknown>;
    // A null prototype keeps a "__proto__" key as data instead of mutating the
    // object's prototype.
    const sorted: Record<string, unknown> = Object.create(null);
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortKeys(record[key]);
    }
    return sorted;
  }

  return value;
}

export function stableKey(value: unknown): string {
  const projected = sortKeys(value);
  const text = JSON.stringify(projected);
  if (text === undefined) {
    throw new DataViewError('invalid_payload', 'stableKey needs a JSON-serialisable value.');
  }

  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }

  return (hash >>> 0).toString(16).padStart(8, '0');
}

export interface OptimisticStore<T> {
  readonly state: T;
  /**
   * Replaces the state and returns a stable idempotency key for the new value.
   * Retrying the same value produces the same key.
   */
  apply(next: T): string;
  /** Restores the state captured by the last apply. A second call is a no-op. */
  rollback(): T;
}

export function createOptimisticStore<T>(initial: T): OptimisticStore<T> {
  let state = initial;
  let previous = initial;
  let hasPrevious = false;

  return {
    get state() {
      return state;
    },
    apply(next: T): string {
      previous = state;
      hasPrevious = true;
      state = next;
      return stableKey(next);
    },
    rollback(): T {
      if (hasPrevious) {
        state = previous;
        hasPrevious = false;
      }
      return state;
    }
  };
}

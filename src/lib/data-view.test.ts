import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PAGE_SIZE,
  DataViewError,
  clampPage,
  createOptimisticStore,
  fromQueryString,
  fromSavedView,
  stableKey,
  toQueryString,
  toSavedView,
  type ListQuery
} from './data-view';

function captureError(run: () => unknown): DataViewError {
  try {
    run();
  } catch (error) {
    if (error instanceof DataViewError) return error;
    throw error;
  }
  throw new Error('Expected the call to throw a DataViewError.');
}

describe('query string', () => {
  it('round-trips search, filters, sort and paging without loss', () => {
    const query: ListQuery = {
      search: 'ada lovelace',
      filters: [
        { key: 'stage', values: ['New: lead', 'Won, closed'] },
        { key: 'owner', values: ['Ada'] }
      ],
      sort: { key: 'updatedAt', direction: 'desc' },
      page: 2,
      pageSize: 50
    };

    const encoded = toQueryString(query);

    expect(encoded).toBe(
      'search=ada+lovelace&filter.stage=New%3A+lead&filter.stage=Won%2C+closed&filter.owner=Ada&sort=updatedAt&sortDir=desc&page=2&pageSize=50'
    );
    expect(fromQueryString(encoded)).toEqual(query);
    expect(fromQueryString(`?${encoded}`)).toEqual(query);
  });

  it('encodes the separator characters inside filter values and decodes them back', () => {
    const query: ListQuery = { filters: [{ key: 'tag', values: ['a, b: c', 'plain'] }] };
    const encoded = toQueryString(query);

    expect(encoded).toBe('filter.tag=a%2C+b%3A+c&filter.tag=plain');
    expect(fromQueryString(encoded)).toEqual(query);
  });

  it('omits empty values and emits parameters in a stable order', () => {
    expect(toQueryString({ search: '', filters: [{ key: 'stage', values: [] }], sort: null })).toBe(
      ''
    );
    expect(
      toQueryString({ pageSize: 10, page: 3, sort: { key: 'name', direction: 'asc' } })
    ).toBe('sort=name&sortDir=asc&page=3&pageSize=10');
  });

  it('ignores unknown keys and falls back to undefined on malformed numbers', () => {
    expect(fromQueryString('?search=ada&unknown=1&page=abc&pageSize=twelve')).toEqual({
      search: 'ada'
    });
    expect(fromQueryString('')).toEqual({});
    expect(fromQueryString('?filter.=x&sortDir=desc')).toEqual({});
    expect(fromQueryString('?page=3&pageSize=25')).toEqual({ page: 3, pageSize: 25 });
  });
});

describe('clampPage', () => {
  it('returns page 1 for an empty set', () => {
    expect(clampPage(1, 0, DEFAULT_PAGE_SIZE)).toBe(1);
    expect(clampPage(9, 0, DEFAULT_PAGE_SIZE)).toBe(1);
  });

  it('returns page 1 for a page below 1', () => {
    expect(clampPage(0, 120, DEFAULT_PAGE_SIZE)).toBe(1);
    expect(clampPage(-4, 120, DEFAULT_PAGE_SIZE)).toBe(1);
  });

  it('returns the last page for a page past the end', () => {
    expect(clampPage(9, 120, DEFAULT_PAGE_SIZE)).toBe(5);
    expect(clampPage(5, 120, DEFAULT_PAGE_SIZE)).toBe(5);
    expect(clampPage(1, 120, DEFAULT_PAGE_SIZE)).toBe(1);
  });

  it('exports a default page size of 25', () => {
    expect(DEFAULT_PAGE_SIZE).toBe(25);
  });
});

describe('stableKey', () => {
  it('ignores object key order', () => {
    const left = stableKey({ a: 1, b: { c: 2, d: 3 } });
    const right = stableKey({ b: { d: 3, c: 2 }, a: 1 });

    expect(left).toBe(right);
    expect(stableKey([1, 2, 3])).toBe(stableKey([1, 2, 3]));
  });

  it('differs when the input differs', () => {
    expect(stableKey({ a: 1 })).not.toBe(stableKey({ a: 2 }));
    expect(stableKey('open')).not.toBe(stableKey('closed'));
  });
});

describe('optimistic store', () => {
  it('applies the next state, then restores the previous one', () => {
    const store = createOptimisticStore({ status: 'open' });
    const key = store.apply({ status: 'closed' });

    expect(store.state).toEqual({ status: 'closed' });
    expect(key).toBe(stableKey({ status: 'closed' }));
    expect(store.rollback()).toEqual({ status: 'open' });
    expect(store.state).toEqual({ status: 'open' });
  });

  it('reuses the same key when the same change is retried', () => {
    const store = createOptimisticStore({ status: 'open' });
    const key = store.apply({ status: 'closed' });
    store.rollback();

    expect(store.apply({ status: 'closed' })).toBe(key);
  });
});

describe('saved view', () => {
  it('carries version 1 and round-trips the query', () => {
    const query: ListQuery = { search: 'ada', page: 2 };
    const view = toSavedView('Open leads', query);

    expect(view).toEqual({ version: 1, name: 'Open leads', query });
    expect(fromSavedView(JSON.stringify(view))).toEqual(view);
  });

  it('rejects a version other than 1 as invalid_version', () => {
    const error = captureError(() =>
      fromSavedView(JSON.stringify({ version: 2, name: 'Open leads', query: {} }))
    );

    expect(error).toBeInstanceOf(DataViewError);
    expect(error.code).toBe('invalid_version');
    expect(error.name).toBe('DataViewError');
  });

  it('rejects malformed JSON and a missing name as invalid_payload', () => {
    expect(captureError(() => fromSavedView('{not json')).code).toBe('invalid_payload');
    expect(
      captureError(() => fromSavedView(JSON.stringify({ version: 1, query: {} }))).code
    ).toBe('invalid_payload');
  });

  it('rejects a query with the wrong field shapes', () => {
    const bad: Record<string, unknown>[] = [
      { query: 'x' },
      { query: { search: 4 } },
      { query: { filters: {} } },
      { query: { filters: [{ key: 'status', values: 'open' }] } },
      { query: { filters: [{ key: '', values: [] }] } },
      { query: { sort: { key: 'created', direction: 'sideways' } } },
      { query: { page: -1 } },
      { query: { page: 1.5 } }
    ];

    for (const entry of bad) {
      const error = captureError(() =>
        fromSavedView(JSON.stringify({ version: 1, name: 'View', ...entry }))
      );
      expect(error, JSON.stringify(entry)).toBeInstanceOf(DataViewError);
      expect(error.code, JSON.stringify(entry)).toBe('invalid_payload');
    }
  });

  it('keeps a valid query intact after validation', () => {
    const query: ListQuery = {
      search: 'ada',
      filters: [{ key: 'status', values: ['open', 'pending'] }],
      sort: { key: 'created', direction: 'desc' },
      page: 2,
      pageSize: 50
    };

    expect(fromSavedView(JSON.stringify(toSavedView('Leads', query)))).toEqual({
      version: 1,
      name: 'Leads',
      query
    });
  });
});

describe('stableKey hardening', () => {
  it('stays stable across nested key order and nested arrays', () => {
    const left = { b: [{ y: 2, x: 1 }], a: { d: 4, c: [3, { f: 6, e: 5 }] } };
    const right = { a: { c: [3, { e: 5, f: 6 }], d: 4 }, b: [{ x: 1, y: 2 }] };

    expect(stableKey(left)).toBe(stableKey(right));
  });

  it('treats a __proto__ key as data and does not pollute prototypes', () => {
    const polluted = JSON.parse('{"__proto__":{"polluted":true}}');
    const withKey = stableKey(polluted);

    expect(withKey).not.toBe(stableKey({}));
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('rejects a value with no JSON projection', () => {
    const error = captureError(() => stableKey(() => 1));

    expect(error).toBeInstanceOf(DataViewError);
    expect(error.code).toBe('invalid_payload');
  });
});

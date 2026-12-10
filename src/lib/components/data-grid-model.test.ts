import { describe, expect, it } from 'vitest';
import { compareCells, paginateRows, sortRows, type DataGridRow } from './data-grid-model';

const rows: DataGridRow[] = [
  { id: 'o1', cells: { reference: 'FW-1042', item: 'Blueprint grid', qty: 2, total: 1280 } },
  { id: 'o2', cells: { reference: 'FW-1043', item: 'Prussian ground', qty: 10, total: 640 } },
  { id: 'o3', cells: { reference: 'FW-1041', item: 'Blueprint grid', qty: 1, total: 0 } },
  { id: 'o4', cells: { reference: 'FW-1044', item: 'Graph paper', qty: 2, total: 320 } }
];

const ids = (result: DataGridRow[]) => result.map((row) => row.id);

describe('compareCells', () => {
  it('compares two numbers numerically', () => {
    expect(compareCells(2, 10)).toBeLessThan(0);
    expect(compareCells(10, 2)).toBeGreaterThan(0);
    expect(compareCells(2, 2)).toBe(0);
  });

  it('compares strings by code unit, not locale', () => {
    expect(compareCells('Apple', 'apple')).toBeLessThan(0);
    expect(compareCells('FW-1042', 'FW-1043')).toBeLessThan(0);
    expect(compareCells('same', 'same')).toBe(0);
  });

  it('treats a missing cell as an empty string', () => {
    expect(compareCells(undefined, 'FW-1042')).toBeLessThan(0);
    expect(compareCells(undefined, undefined)).toBe(0);
  });

  it('falls back to text when the pair mixes types', () => {
    expect(compareCells(2, '10')).toBeGreaterThan(0);
  });
});

describe('sortRows', () => {
  it('returns the input array unchanged when there is no sort', () => {
    expect(sortRows(rows, null)).toBe(rows);
  });

  it('sorts strings ascending and descending', () => {
    expect(ids(sortRows(rows, { key: 'reference', direction: 'asc' }))).toEqual([
      'o3',
      'o1',
      'o2',
      'o4'
    ]);
    expect(ids(sortRows(rows, { key: 'reference', direction: 'desc' }))).toEqual([
      'o4',
      'o2',
      'o1',
      'o3'
    ]);
  });

  it('sorts numbers numerically, not as text', () => {
    expect(ids(sortRows(rows, { key: 'qty', direction: 'asc' }))).toEqual([
      'o3',
      'o1',
      'o4',
      'o2'
    ]);
  });

  it('keeps original order for equal values', () => {
    expect(ids(sortRows(rows, { key: 'item', direction: 'asc' }))).toEqual([
      'o1',
      'o3',
      'o4',
      'o2'
    ]);
    expect(ids(sortRows(rows, { key: 'qty', direction: 'asc' }))).toEqual([
      'o3',
      'o1',
      'o4',
      'o2'
    ]);
  });

  it('does not mutate the input array', () => {
    const before = ids(rows);
    sortRows(rows, { key: 'total', direction: 'desc' });
    expect(ids(rows)).toEqual(before);
  });

  it('sorts a missing cell first ascending', () => {
    const withGap: DataGridRow[] = [
      { id: 'a', cells: { reference: 'FW-2' } },
      { id: 'b', cells: {} },
      { id: 'c', cells: { reference: 'FW-1' } }
    ];
    expect(ids(sortRows(withGap, { key: 'reference', direction: 'asc' }))).toEqual([
      'b',
      'c',
      'a'
    ]);
  });
});

describe('paginateRows', () => {
  it('slices the requested page and reports the page count', () => {
    const result = paginateRows(rows, 2, 2);

    expect(ids(result.rows)).toEqual(['o3', 'o4']);
    expect(result.page).toBe(2);
    expect(result.pageCount).toBe(2);
  });

  it('clamps an out-of-range page to the last page before slicing', () => {
    const result = paginateRows(rows, 9, 2);

    expect(ids(result.rows)).toEqual(['o3', 'o4']);
    expect(result.page).toBe(2);
  });

  it('keeps a page count of one for empty rows', () => {
    const result = paginateRows([], 4, 2);

    expect(result.rows).toEqual([]);
    expect(result.page).toBe(1);
    expect(result.pageCount).toBe(1);
  });
});

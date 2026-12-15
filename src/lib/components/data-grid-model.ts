import { clampPage } from '../data-view';

export type Cell = string | number;

export interface DataGridColumn {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'start' | 'end';
}

export interface DataGridRow {
  id: string;
  cells: Record<string, Cell>;
}

export interface SortState {
  key: string;
  direction: 'asc' | 'desc';
}

export function compareCells(a: Cell | undefined, b: Cell | undefined): number {
  const left = a ?? '';
  const right = b ?? '';
  if (typeof left === 'number' && typeof right === 'number') {
    return left - right;
  }

  const leftText = String(left);
  const rightText = String(right);
  if (leftText < rightText) return -1;
  if (leftText > rightText) return 1;
  return 0;
}

export function sortRows(rows: DataGridRow[], sort: SortState | null): DataGridRow[] {
  if (!sort) return rows;

  const direction = sort.direction === 'asc' ? 1 : -1;
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      const order = compareCells(a.row.cells[sort.key], b.row.cells[sort.key]);
      return order !== 0 ? order * direction : a.index - b.index;
    })
    .map((entry) => entry.row);
}

export interface PageRows {
  rows: DataGridRow[];
  page: number;
  pageCount: number;
}

export function paginateRows(rows: DataGridRow[], page: number, pageSize: number): PageRows {
  const size = Number.isFinite(pageSize) && pageSize > 0 ? Math.max(1, Math.floor(pageSize)) : 1;
  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  const current = clampPage(page, rows.length, size);
  const start = (current - 1) * size;
  return { rows: rows.slice(start, start + size), page: current, pageCount };
}

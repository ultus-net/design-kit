import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import BoundGrid from './data-grid-binding.fixture.svelte';
import DataGrid from './DataGrid.svelte';
import type { DataGridColumn, DataGridRow } from './data-grid-model';

const columns: DataGridColumn[] = [
  { key: 'reference', header: 'Reference', sortable: true },
  { key: 'item', header: 'Item', sortable: true },
  { key: 'qty', header: 'Qty', sortable: true, align: 'end' },
  { key: 'total', header: 'Total', sortable: true, align: 'end' }
];

const rows: DataGridRow[] = [
  { id: 'o1', cells: { reference: 'FW-1042', item: 'Blueprint grid', qty: 2, total: 1280 } },
  { id: 'o2', cells: { reference: 'FW-1043', item: 'Prussian ground', qty: 10, total: 640 } },
  { id: 'o3', cells: { reference: 'FW-1041', item: 'Blueprint grid', qty: 1, total: 0 } },
  { id: 'o4', cells: { reference: 'FW-1044', item: 'Graph paper', qty: 2, total: 320 } }
];

function renderGrid(props: Record<string, unknown> = {}) {
  return render(DataGrid, {
    props: { label: 'Orders', columns, rows, ...props }
  });
}

function tabCell(container: HTMLElement): HTMLElement | null {
  return container.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]');
}

function cellAt(container: HTMLElement, rowId: string, columnKey: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(
    `[data-row-id="${rowId}"][data-column-key="${columnKey}"]`
  );
}

function tabAt(container: HTMLElement): string | null {
  const cell = tabCell(container);
  return cell ? `${cell.dataset.rowId}:${cell.dataset.columnKey}` : null;
}

function rowOrder(container: HTMLElement): (string | null)[] {
  return [...container.querySelectorAll('tbody tr')].map(
    (row) => row.querySelector('[role="gridcell"]')?.getAttribute('data-row-id') ?? null
  );
}

async function press(container: HTMLElement, key: string, init: KeyboardEventInit = {}) {
  const cell = tabCell(container);
  if (!cell) throw new Error('No grid cell has the tab stop.');
  await fireEvent.keyDown(cell, { key, ...init });
  await tick();
  await tick();
}

describe('DataGrid', () => {
  it('renders a labelled grid with one tab stop on the first cell', () => {
    const { container } = renderGrid();

    expect(screen.getByRole('grid', { name: 'Orders' })).toBeTruthy();
    expect(screen.getAllByRole('columnheader')).toHaveLength(4);
    expect(screen.getAllByRole('gridcell')).toHaveLength(16);
    expect(container.querySelectorAll('[role="gridcell"][tabindex="0"]')).toHaveLength(1);
    expect(tabAt(container)).toBe('o1:reference');
  });

  it('starts the tab stop on the selected row', () => {
    const { container } = renderGrid({ selected: 'o3' });

    expect(tabAt(container)).toBe('o3:reference');
    expect(screen.getByRole('row', { selected: true })).toBeTruthy();
    expect(cellAt(container, 'o3', 'reference')?.closest('tr')?.getAttribute('aria-selected')).toBe(
      'true'
    );
  });

  it('cycles ascending, descending and unsorted from a header click', async () => {
    const onSort = vi.fn();
    const { container } = renderGrid({ onSort });

    await fireEvent.click(screen.getByRole('button', { name: /Reference/ }));
    await tick();
    expect(onSort).toHaveBeenLastCalledWith({ key: 'reference', direction: 'asc' });
    expect(
      screen.getByRole('columnheader', { name: /Reference/ }).getAttribute('aria-sort')
    ).toBe('ascending');
    expect(rowOrder(container)).toEqual(['o3', 'o1', 'o2', 'o4']);

    await fireEvent.click(screen.getByRole('button', { name: /Reference/ }));
    await tick();
    expect(onSort).toHaveBeenLastCalledWith({ key: 'reference', direction: 'desc' });
    expect(
      screen.getByRole('columnheader', { name: /Reference/ }).getAttribute('aria-sort')
    ).toBe('descending');
    expect(rowOrder(container)).toEqual(['o4', 'o2', 'o1', 'o3']);

    await fireEvent.click(screen.getByRole('button', { name: /Reference/ }));
    await tick();
    expect(onSort).toHaveBeenLastCalledWith(null);
    expect(
      screen.getByRole('columnheader', { name: /Reference/ }).getAttribute('aria-sort')
    ).toBe(null);
    expect(rowOrder(container)).toEqual(['o1', 'o2', 'o3', 'o4']);
  });

  it('sorts from a parent-driven sort prop', async () => {
    const { container, rerender } = renderGrid();

    await rerender({ sort: { key: 'qty', direction: 'asc' } });
    await tick();

    expect(rowOrder(container)).toEqual(['o3', 'o1', 'o4', 'o2']);
    expect(screen.getByRole('columnheader', { name: /Qty/ }).getAttribute('aria-sort')).toBe(
      'ascending'
    );

    await rerender({ sort: null });
    await tick();

    expect(rowOrder(container)).toEqual(['o1', 'o2', 'o3', 'o4']);
    expect(screen.getByRole('columnheader', { name: /Qty/ }).getAttribute('aria-sort')).toBe(null);
  });

  it('sorts numbers numerically', async () => {
    const { container } = renderGrid();

    await fireEvent.click(screen.getByRole('button', { name: /Qty/ }));
    await tick();

    expect(rowOrder(container)).toEqual(['o3', 'o1', 'o4', 'o2']);
  });

  it('moves the tab stop with the arrows and clamps at the edges', async () => {
    const { container } = renderGrid();

    await press(container, 'ArrowDown');
    expect(tabAt(container)).toBe('o2:reference');
    expect(document.activeElement).toBe(tabCell(container));

    await press(container, 'ArrowRight');
    expect(tabAt(container)).toBe('o2:item');

    await press(container, 'ArrowUp');
    expect(tabAt(container)).toBe('o1:item');

    await press(container, 'ArrowUp');
    expect(tabAt(container)).toBe('o1:item');

    await press(container, 'ArrowLeft');
    expect(tabAt(container)).toBe('o1:reference');

    await press(container, 'ArrowLeft');
    expect(tabAt(container)).toBe('o1:reference');
  });

  it('moves to the row ends and the grid ends with Home, End and Ctrl', async () => {
    const { container } = renderGrid();

    await press(container, 'End');
    expect(tabAt(container)).toBe('o1:total');

    await press(container, 'Home');
    expect(tabAt(container)).toBe('o1:reference');

    await press(container, 'End', { ctrlKey: true });
    expect(tabAt(container)).toBe('o4:total');

    await press(container, 'Home', { ctrlKey: true });
    expect(tabAt(container)).toBe('o1:reference');
  });

  it('selects the focused row with Space and calls onSelect', async () => {
    const onSelect = vi.fn();
    const { container } = renderGrid({ onSelect });

    await press(container, ' ');
    expect(onSelect).toHaveBeenLastCalledWith('o1');
    expect(cellAt(container, 'o1', 'reference')?.closest('tr')?.getAttribute('aria-selected')).toBe(
      'true'
    );

    await press(container, 'ArrowDown');
    await press(container, ' ');
    expect(onSelect).toHaveBeenLastCalledWith('o2');
    expect(cellAt(container, 'o2', 'reference')?.closest('tr')?.getAttribute('aria-selected')).toBe(
      'true'
    );
    expect(cellAt(container, 'o1', 'reference')?.closest('tr')?.getAttribute('aria-selected')).toBe(
      'false'
    );
  });

  it('selects a row on a cell click and moves the tab stop there', async () => {
    const onSelect = vi.fn();
    const { container } = renderGrid({ onSelect });

    await fireEvent.click(cellAt(container, 'o2', 'item') as HTMLElement);
    await tick();

    expect(onSelect).toHaveBeenCalledWith('o2');
    expect(tabAt(container)).toBe('o2:item');
    expect(cellAt(container, 'o2', 'item')?.closest('tr')?.getAttribute('aria-selected')).toBe(
      'true'
    );
  });

  it('keeps the tab stop on the same row after a sort', async () => {
    const { container } = renderGrid();

    await fireEvent.click(cellAt(container, 'o2', 'qty') as HTMLElement);
    await tick();
    expect(tabAt(container)).toBe('o2:qty');

    await fireEvent.click(screen.getByRole('button', { name: /Reference/ }));
    await tick();

    expect(rowOrder(container)).toEqual(['o3', 'o1', 'o2', 'o4']);
    expect(tabAt(container)).toBe('o2:qty');
  });

  it('falls back to the first row at the same column when rows shrink', async () => {
    const { container, rerender } = renderGrid();

    await press(container, 'End', { ctrlKey: true });
    expect(tabAt(container)).toBe('o4:total');

    await rerender({ rows: rows.slice(0, 2) });
    await tick();
    await tick();

    expect(tabAt(container)).toBe('o1:total');
  });

  it('falls back to the first cell when the focused row and column both disappear', async () => {
    const { container, rerender } = renderGrid();

    await press(container, 'End', { ctrlKey: true });
    expect(tabAt(container)).toBe('o4:total');

    await rerender({ rows: rows.slice(0, 2), columns: columns.slice(0, 1) });
    await tick();
    await tick();

    expect(tabAt(container)).toBe('o1:reference');
  });

  it('renders a non-sortable header without a button', () => {
    renderGrid({
      columns: [
        { key: 'reference', header: 'Reference' },
        { key: 'item', header: 'Item', sortable: true }
      ]
    });

    expect(screen.queryByRole('button', { name: /Reference/ })).toBe(null);
    expect(screen.getByRole('button', { name: /Item/ })).toBeTruthy();
  });

  it('renders the dense and sticky modifiers', () => {
    const { container } = renderGrid({ dense: true, stickyHead: true });
    const outer = container.firstElementChild;

    expect(outer?.classList.contains('fw-data-grid--dense')).toBe(true);
    expect(outer?.classList.contains('fw-data-grid--sticky')).toBe(true);
  });

  it('renders an empty state instead of the grid', () => {
    renderGrid({ rows: [] });

    expect(screen.getByText('No rows.')).toBeTruthy();
    expect(screen.queryByRole('grid')).toBeNull();
  });

  it('omits the pager when there are no rows', () => {
    renderGrid({ rows: [], pageSize: 2 });

    expect(screen.getByText('No rows.')).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).toBeNull();
  });

  it('renders one page of rows and a Pagination control when paging is on', async () => {
    const { container } = renderGrid({ page: 1, pageSize: 2 });

    expect(rowOrder(container)).toEqual(['o1', 'o2']);
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBe('page');

    await fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await tick();

    expect(rowOrder(container)).toEqual(['o3', 'o4']);
    expect(screen.getByRole('button', { name: 'Page 2' }).getAttribute('aria-current')).toBe('page');
  });

  it('resets to page 1 when the sort changes and calls onPageChange', async () => {
    const onPageChange = vi.fn();
    const { container } = renderGrid({ page: 2, pageSize: 2, onPageChange });
    expect(rowOrder(container)).toEqual(['o3', 'o4']);

    await fireEvent.click(screen.getByRole('button', { name: /Reference/ }));
    await tick();
    await tick();

    expect(onPageChange).toHaveBeenLastCalledWith(1);
    expect(rowOrder(container)).toEqual(['o3', 'o1']);
    expect(screen.getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBe('page');
  });

  it('clamps an out-of-range page before rendering', async () => {
    const { container, rerender } = renderGrid({ page: 1, pageSize: 2 });
    expect(rowOrder(container)).toEqual(['o1', 'o2']);

    await rerender({ page: 99 });

    expect(rowOrder(container)).toEqual(['o3', 'o4']);
    expect(screen.getByRole('button', { name: 'Page 2' }).getAttribute('aria-current')).toBe('page');
    expect(cellAt(container, 'o1', 'reference')).toBeNull();
  });

  it('re-slices when pageSize changes and clamps the page', async () => {
    const { container, rerender } = renderGrid({ page: 2, pageSize: 2 });
    expect(rowOrder(container)).toEqual(['o3', 'o4']);

    await rerender({ page: 2, pageSize: 3 });
    await tick();
    expect(rowOrder(container)).toEqual(['o4']);

    await rerender({ page: 2, pageSize: 4 });
    await tick();
    expect(rowOrder(container)).toEqual(['o1', 'o2', 'o3', 'o4']);
  });

  it('clamps and writes back an out-of-range bound page', async () => {
    const { container } = render(BoundGrid);
    await tick();
    await tick();

    expect(screen.getByTestId('page').textContent).toBe('2');
    expect(rowOrder(container)).toEqual(['o3', 'o4']);
  });

  it('keeps focus on the first row of the new page at the same column', async () => {
    const { container, rerender } = renderGrid({ page: 1, pageSize: 2 });
    await press(container, 'ArrowRight');
    expect(tabAt(container)).toBe('o1:item');

    await rerender({ page: 2 });
    await tick();
    await tick();

    expect(tabAt(container)).toBe('o3:item');
    expect(document.activeElement).toBe(cellAt(container, 'o3', 'item'));
  });

  it('pages with PageDown and keeps focus inside the grid', async () => {
    const { container } = renderGrid({ page: 1, pageSize: 2 });
    await press(container, 'ArrowRight');
    expect(tabAt(container)).toBe('o1:item');

    await press(container, 'PageDown');
    await tick();

    expect(rowOrder(container)).toEqual(['o3', 'o4']);
    expect(tabAt(container)).toBe('o3:item');
    expect(document.activeElement).toBe(cellAt(container, 'o3', 'item'));
  });

  it('leaves PageDown to the browser when paging is off', async () => {
    const { container } = renderGrid();
    const cell = tabCell(container);
    expect(cell).not.toBeNull();

    expect(await fireEvent.keyDown(cell as HTMLElement, { key: 'PageDown' })).toBe(true);
  });

  it('does not announce a page reset on mount', async () => {
    const onPageChange = vi.fn();
    renderGrid({ page: 2, pageSize: 2, onPageChange });

    await tick();
    await tick();

    expect(onPageChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Page 2' }).getAttribute('aria-current')).toBe('page');
  });
});

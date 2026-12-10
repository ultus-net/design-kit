<script lang="ts">
  import { tick, untrack } from 'svelte';
  import Pagination from './Pagination.svelte';
  import {
    paginateRows,
    sortRows,
    type DataGridColumn,
    type DataGridRow,
    type SortState
  } from './data-grid-model';

  interface Props {
    label: string;
    columns: DataGridColumn[];
    rows: DataGridRow[];
    sort?: SortState | null;
    selected?: string;
    dense?: boolean;
    stickyHead?: boolean;
    page?: number;
    pageSize?: number;
    onSort?: (sort: SortState | null) => void;
    onSelect?: (id: string) => void;
    onPageChange?: (page: number) => void;
  }

  let {
    label,
    columns,
    rows,
    sort = $bindable(null),
    selected = $bindable(''),
    dense = false,
    stickyHead = false,
    page = $bindable(1),
    pageSize = $bindable(undefined),
    onSort,
    onSelect,
    onPageChange
  }: Props = $props();

  const sortedRows = $derived(sortRows(rows, sort));
  const paged = $derived(
    pageSize !== undefined && pageSize > 0 ? paginateRows(sortedRows, page, pageSize) : null
  );
  const visibleRows = $derived(paged?.rows ?? sortedRows);
  const pageCount = $derived(paged?.pageCount ?? 1);
  const currentPage = $derived(paged?.page ?? 1);

  interface Position {
    rowId: string;
    columnKey: string;
  }

  // Read the initial set once so the tab stop is right on first render.
  let focused = $state<Position>(
    untrack(() => {
      const row = visibleRows.find((candidate) => candidate.id === selected) ?? visibleRows[0];
      return { rowId: row?.id ?? '', columnKey: columns[0]?.key ?? '' };
    })
  );

  let root: HTMLDivElement;
  let focusWasInside = false;

  // Capture focus before the DOM updates, so a removed cell can restore it.
  $effect.pre(() => {
    void visibleRows;
    focusWasInside = Boolean(root) && root.contains(document.activeElement);
  });

  // A sort, a page or a row change can remove the focused row or column. Fall
  // back to the first row at the same column, then to the first cell.
  $effect(() => {
    const rowIds = visibleRows.map((row) => row.id);
    const columnKeys = columns.map((column) => column.key);
    if (rowIds.length === 0 || columnKeys.length === 0) return;

    const current = untrack(() => focused);
    const rowId = rowIds.includes(current.rowId) ? current.rowId : rowIds[0];
    const columnKey = columnKeys.includes(current.columnKey) ? current.columnKey : columnKeys[0];
    if (rowId !== current.rowId || columnKey !== current.columnKey) {
      focused = { rowId, columnKey };
      if (focusWasInside) {
        focusWasInside = false;
        void focusCell({ rowId, columnKey });
      }
    }
  });

  $effect(() => {
    if (paged && page !== paged.page) page = paged.page;
  });

  let previousSort = untrack(() => sort);
  $effect(() => {
    const next = sort;
    if (next?.key === previousSort?.key && next?.direction === previousSort?.direction) return;
    previousSort = next;
    if (!paged) return;
    page = 1;
    onPageChange?.(1);
  });

  function cellElement(position: Position): HTMLElement | null {
    return (
      root?.querySelector<HTMLElement>(
        `[data-row-id="${CSS.escape(position.rowId)}"][data-column-key="${CSS.escape(position.columnKey)}"]`
      ) ?? null
    );
  }

  async function focusCell(position: Position): Promise<void> {
    focused = position;
    await tick();
    cellElement(position)?.focus();
  }

  function selectCell(position: Position): void {
    focused = position;
    selected = position.rowId;
    onSelect?.(position.rowId);
  }

  function toggleSort(key: string): void {
    const next: SortState | null =
      sort?.key !== key
        ? { key, direction: 'asc' }
        : sort.direction === 'asc'
          ? { key, direction: 'desc' }
          : null;
    sort = next;
    onSort?.(next);
  }

  function changePage(next: number): void {
    if (!paged || !Number.isFinite(next)) return;
    const target = Math.min(Math.max(1, Math.floor(next)), pageCount);
    if (target === currentPage) return;
    page = target;
    onPageChange?.(target);
  }

  function onCellKeydown(event: KeyboardEvent, row: DataGridRow, column: DataGridColumn): void {
    const rowIndex = visibleRows.findIndex((candidate) => candidate.id === row.id);
    const columnIndex = columns.findIndex((candidate) => candidate.key === column.key);
    if (rowIndex < 0 || columnIndex < 0) return;

    const move = (nextRow: number, nextColumn: number): void => {
      const targetRow = visibleRows[Math.min(Math.max(nextRow, 0), visibleRows.length - 1)];
      const targetColumn = columns[Math.min(Math.max(nextColumn, 0), columns.length - 1)];
      void focusCell({ rowId: targetRow.id, columnKey: targetColumn.key });
    };

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        move(rowIndex + 1, columnIndex);
        return;
      case 'ArrowUp':
        event.preventDefault();
        move(rowIndex - 1, columnIndex);
        return;
      case 'ArrowRight':
        event.preventDefault();
        move(rowIndex, columnIndex + 1);
        return;
      case 'ArrowLeft':
        event.preventDefault();
        move(rowIndex, columnIndex - 1);
        return;
      case 'PageDown':
        // Without paging the native page scroll stays in charge.
        if (!paged) return;
        event.preventDefault();
        changePage(currentPage + 1);
        return;
      case 'PageUp':
        if (!paged) return;
        event.preventDefault();
        changePage(currentPage - 1);
        return;
      case 'Home':
        event.preventDefault();
        if (event.ctrlKey) move(0, 0);
        else move(rowIndex, 0);
        return;
      case 'End':
        event.preventDefault();
        if (event.ctrlKey) move(visibleRows.length - 1, columns.length - 1);
        else move(rowIndex, columns.length - 1);
        return;
      case ' ':
        event.preventDefault();
        selectCell({ rowId: row.id, columnKey: column.key });
        return;
      default:
        return;
    }
  }
</script>

<div
  class="fw-data-grid"
  class:fw-data-grid--dense={dense}
  class:fw-data-grid--sticky={stickyHead}
  bind:this={root}
>
  {#if sortedRows.length === 0}
    <p class="fw-data-grid__empty">No rows.</p>
  {:else}
    <div class="fw-data-grid__scroll">
      <table role="grid" aria-label={label}>
        <thead>
          <tr>
            {#each columns as column (column.key)}
              <th
                role="columnheader"
                scope="col"
                class:fw-data-grid__end={column.align === 'end'}
                aria-sort={sort?.key === column.key
                  ? sort.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : undefined}
              >
                {#if column.sortable}
                  <button
                    type="button"
                    class="fw-data-grid__sort"
                    onclick={() => toggleSort(column.key)}
                  >
                    {column.header}
                    <span class="fw-data-grid__mark" aria-hidden="true"
                      >{sort?.key === column.key ? (sort.direction === 'asc' ? '▲' : '▼') : ''}</span
                    >
                  </button>
                {:else}
                  {column.header}
                {/if}
              </th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each visibleRows as row (row.id)}
            <tr aria-selected={row.id === selected}>
              {#each columns as column (column.key)}
                <td
                  role="gridcell"
                  data-row-id={row.id}
                  data-column-key={column.key}
                  class:fw-data-grid__end={column.align === 'end'}
                  tabindex={focused.rowId === row.id && focused.columnKey === column.key ? 0 : -1}
                  onclick={() => selectCell({ rowId: row.id, columnKey: column.key })}
                  onkeydown={(event) => onCellKeydown(event, row, column)}
                >
                  {row.cells[column.key] ?? ''}
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>

{#if paged && visibleRows.length > 0}
  <div class="fw-data-grid__pagination">
    <Pagination page={currentPage} {pageCount} onPageChange={changePage} />
  </div>
{/if}

<style>
  .fw-data-grid {
    border: 1px solid var(--fw-border);
    background: var(--fw-raised);
    overflow: hidden;
  }

  .fw-data-grid__scroll {
    overflow: auto;
  }

  .fw-data-grid__pagination {
    margin-block-start: var(--fw-space-3);
  }

  .fw-data-grid table {
    border-collapse: collapse;
    inline-size: 100%;
  }

  .fw-data-grid th,
  .fw-data-grid td {
    padding: var(--fw-space-2) var(--fw-space-3);
    border-bottom: 1px solid var(--fw-border);
    text-align: left;
    font-size: var(--fw-font-size-body-xs);
  }

  .fw-data-grid--dense th,
  .fw-data-grid--dense td {
    padding: var(--fw-space-1) var(--fw-space-2);
  }

  .fw-data-grid th {
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    font-weight: var(--fw-weight-semibold);
    letter-spacing: var(--fw-tracking-caps);
    text-transform: uppercase;
  }

  .fw-data-grid--sticky thead th {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    background: var(--fw-raised);
  }

  .fw-data-grid td {
    cursor: pointer;
    color: var(--fw-text);
  }

  .fw-data-grid tbody tr:hover td {
    background: var(--fw-sunken);
  }

  .fw-data-grid tbody tr[aria-selected='true'] td {
    background: var(--fw-accent);
    color: var(--fw-on-accent);
  }

  .fw-data-grid td:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: -2px;
  }

  .fw-data-grid .fw-data-grid__end {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .fw-data-grid .fw-data-grid__sort {
    display: inline-flex;
    align-items: center;
    gap: var(--fw-space-1);
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    cursor: pointer;
  }

  .fw-data-grid .fw-data-grid__sort:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-data-grid .fw-data-grid__mark {
    display: inline-grid;
    place-content: center;
    inline-size: 1ch;
    font-size: var(--fw-font-size-body-xxs);
  }

  .fw-data-grid__empty {
    margin: 0;
    padding: var(--fw-space-3);
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }
</style>

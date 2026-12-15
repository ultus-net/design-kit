<script lang="ts">
  import DataGrid from '$lib/components/DataGrid.svelte';
  import SegmentedControl from '$lib/components/SegmentedControl.svelte';
  import type { DataGridColumn, DataGridRow, SortState } from '$lib/components/data-grid-model';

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
    { id: 'o4', cells: { reference: 'FW-1044', item: 'Graph paper', qty: 2, total: 320 } },
    { id: 'o5', cells: { reference: 'FW-1045', item: 'Oxide wash', qty: 5, total: 980 } },
    { id: 'o6', cells: { reference: 'FW-1046', item: 'Ledger tape', qty: 12, total: 240 } }
  ];

  const referenceById = new Map(rows.map((row) => [row.id, String(row.cells.reference ?? '')]));

  let sort = $state<SortState | null>(null);
  let selected = $state('o2');
  let page = $state(1);
  let size = $state('3');

  const sizeOptions = [
    { value: '3', label: '3 rows' },
    { value: '6', label: '6 rows' }
  ];
</script>

<div class="demo-stack">
  <SegmentedControl
    label="Rows per page"
    bind:value={size}
    options={sizeOptions}
    name="data-grid-size"
    onchange={() => (page = 1)}
  />
  <DataGrid
    label="Recent orders"
    {columns}
    {rows}
    bind:sort
    bind:selected
    bind:page
    pageSize={Number(size)}
  />
  <p class="readout">
    Selected: <strong>{referenceById.get(selected) ?? 'None'}</strong>
    · Page {page}
    {#if sort}
      · Sorted by {sort.key}, {sort.direction === 'asc' ? 'ascending' : 'descending'}
    {/if}
  </p>
  <p class="note">
    Click a sortable header to cycle ascending, descending and unsorted; a sort returns to page 1.
    Arrow keys move across cells, Home and End reach the row ends, Ctrl with Home or End reaches the
    grid edges, PageDown and PageUp change the page, and Space selects the row.
  </p>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-3);
    max-width: 46rem;
  }

  .readout {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .readout strong {
    color: var(--fw-text);
    font-weight: var(--fw-weight-semibold);
  }

  .note {
    max-width: 60ch;
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

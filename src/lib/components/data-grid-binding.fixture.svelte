<script lang="ts">
  import DataGrid from './DataGrid.svelte';
  import type { DataGridColumn, DataGridRow } from './data-grid-model';

  const columns: DataGridColumn[] = [
    { key: 'reference', header: 'Reference', sortable: true },
    { key: 'qty', header: 'Qty', sortable: true, align: 'end' }
  ];

  const rows: DataGridRow[] = [
    { id: 'o1', cells: { reference: 'FW-1042', qty: 2 } },
    { id: 'o2', cells: { reference: 'FW-1043', qty: 10 } },
    { id: 'o3', cells: { reference: 'FW-1041', qty: 1 } },
    { id: 'o4', cells: { reference: 'FW-1044', qty: 2 } }
  ];

  let page = $state(99);
  let pageSize = $state(2);
</script>

<DataGrid label="Bound orders" {columns} {rows} bind:page bind:pageSize />
<p data-testid="page">{page}</p>
<p data-testid="page-size">{pageSize}</p>

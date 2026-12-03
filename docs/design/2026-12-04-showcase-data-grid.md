# Design: showcase 4, DataGrid (0.14.0)

Date: 2026-12-04
Status: approved
Batch: fourth and last of the showcase set, hand-rolled, one PR per component

## Context

0.13.0 shipped `TreeView`. `DataGrid` closes the showcase set and adds no
dependency on the earlier three. `Table` already covers static markup, but it
exposes a focusable scroll region and no per-cell state. A grid needs one
roving tab stop, `aria-sort` on headers and a selection model, so `DataGrid`
shares `Table`'s tokens and visual language rather than its markup.

## Goals

- Ship `DataGrid` with a typed `Props`, token-only CSS, plain markup, a
  behavioural test, a demo and a `/components` section.
- Add a pure `data-grid-model.ts` with `sortRows` and `compareCells` and its
  own unit test.
- Sort by column, select one row, and move focus across body cells with a
  single roving tab stop.
- Add no runtime dependency and no new design token. Move the component count
  46 to 47.

## Non-goals

- No editing, filtering, pagination, virtualisation or async rows.
- No column resize, reorder, pinning or hiding. No grouping or aggregation.
- No multi-select, checkbox column or row expansion.
- No custom cell renderers. A cell is text or a number, and the caller
  preformats it.
- No locale-aware sorting. The order is deterministic on every machine.
- No rows-per-page control and no row detail panel.

## Component contract

### Props

- `label: string`: the accessible name of the grid.
- `columns: DataGridColumn[]`: the column order and headers.
- `rows: DataGridRow[]`: the caller data, unsorted.
- `sort?: SortState | null`: bindable, the active sort, `null` when unsorted.
- `selected?: string`: bindable, the selected row id, `''` when none.
- `dense?: boolean`: tighter cell padding, default `false`.
- `stickyHead?: boolean`: the header stays visible while the body scrolls,
  default `false`.
- `onSort?: (sort: SortState | null) => void`: called on a header sort change.
- `onSelect?: (id: string) => void`: called when a row is selected.

### Types

```ts
type Cell = string | number;

interface DataGridColumn {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'start' | 'end';
}

interface DataGridRow {
  id: string;
  cells: Record<string, Cell>;
}

interface SortState {
  key: string;
  direction: 'asc' | 'desc';
}
```

Row ids are caller-supplied and unique. Cells are keyed by column key. A
missing cell renders empty, and a column with no cells still renders.

### Behaviour

- Clicking a sortable header cycles ascending, descending, then unsorted.
  Each change sets `sort` and calls `onSort`.
- `sortRows` is stable. Two numbers compare numerically. Any other pair
  compares `String(value)` by code unit, so the order never depends on the
  machine locale.
- Clicking a body cell selects its row: sets `selected` and calls `onSelect`.
  Space on a focused cell does the same.
- Exactly one body cell has `tabindex="0"`. On mount it is the selected row's
  first column when that row is visible, otherwise the first row's first
  column.
- Arrow keys move one cell and clamp at the edges. Home and End move to the
  first and last column of the current row. Ctrl+Home and Ctrl+End move to the
  first and last cell of the grid. Space selects and prevents the page scroll.
  Enter on a body cell does nothing.
- After a sort, the tab stop follows the same row id at the same column when
  that row survives. If the row is gone, the stop falls back to the same
  column in the first row, then to the first cell.
- Sortable headers are native buttons in the tab order. The body adds exactly
  one tab stop, so the grid is not a single tab stop overall; the header
  buttons stay reachable without arrow keys.
- An empty `rows` array renders a muted `No rows.` paragraph instead of the
  grid.

### Semantics

- The table carries `role="grid"` and `aria-label={label}`. Header cells carry
  `role="columnheader"`, body cells `role="gridcell"`, and rows `role="row"`.
- Only the active sort column carries `aria-sort`, set to `ascending` or
  `descending`. Unsorted columns omit the attribute.
- Each row carries `aria-selected` from `selected`.
- A cell whose column uses `align="end"` is right-aligned and uses tabular
  numerals.
- The selected row uses the accent pair, and the focus ring uses
  `--fw-focus`.

### Model

- `data-grid-model.ts` exports `Cell`, `DataGridColumn`, `DataGridRow`,
  `SortState`, `compareCells(a, b)` and `sortRows(rows, sort)`.
- `compareCells` returns a negative number, zero or a positive number. Two
  numbers compare numerically; otherwise `String` values compare by code
  unit.
- `sortRows` returns the input array unchanged when `sort` is `null`.
  Otherwise it returns a stable sorted copy and never mutates the input.
- The component derives its body from `sortRows(rows, sort)` and does not
  sort in place.

## Shared conventions

- One component per file, one test beside it, one demo, one `/components`
  section.
- Exports in `src/lib/index.ts` in alphabetical order.
- CSS class prefix `fw-`, BEM suffixes, tokens only.
- Failure contract: local UI state only. A sort or selection invokes a caller
  callback and sends nothing. No write, send or delete path is added.

## Phasing

| Step | Scope |
| --- | --- |
| 1 | Design doc and `docs/roadmap.md` (move `DataGrid` to in flight) |
| 2 | `data-grid-model.ts` and its unit test |
| 3 | `DataGrid.svelte` and its behavioural test |
| 4 | Demo, export, `/components` section, count 46 to 47, CHANGELOG, 0.14.0 |
| 5 | Gates, browser keyboard pass, review, one PR |

## Risks

- A sort or a row change can strand the roving tab stop. Key it by row id and
  column key, then clamp to the first row or cell rather than leaving
  `tabindex="0"` on a removed cell.
- Header buttons add tab stops. That is deliberate and documented; do not
  make them `tabindex="-1"`, or keyboard users cannot sort without entering
  the body.
- Space on a focused grid cell scrolls the page by default. Prevent it only
  when the key is handled.
- `aria-sort` belongs on the header cell, not the button inside it.
- A sticky header can clip the focus ring on the first row. Give the scroll
  container scroll padding and check it in the browser pass.
- Mixed cell types in one column produce a code-unit order. Document it and
  keep one type per column in the demo.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast` and `npm run build` pass.
- A browser pass confirms: header click sorts and cycles back to unsorted,
  `aria-sort` follows the active column, arrow and Home/End movement clamps,
  Ctrl+Home and Ctrl+End reach the edges, Space selects and updates the
  readout, one body tab stop, and focus survives a sort.
- `/components` prerenders the DataGrid section at desktop and narrow width.
- No new dependency, token or colour pair. The component count is 47.

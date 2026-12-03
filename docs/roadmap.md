# Roadmap

The kit ships in batches. A batch is one design doc, one pull request, one
version, a full gate run and a browser pass. This page is the queue. The
shipped record is `CHANGELOG.md`, and each batch's contract lives in
`docs/design/`.

## Shipped

| Version | Scope |
| --- | --- |
| 0.7.0 | 29 components: form controls, chrome and advanced pieces, plus the contrast and count gates. |
| 0.8.0 | 34 components: `Slider`, `NumberInput`, `FileInput`, `SegmentedControl` and `Popover`. |
| 0.9.0 | 38 components: `ContextMenu`, `HoverCard`, `ScrollArea` and `Separator`, plus the shared `resolvePlacement` helper. |
| 0.10.0 | 43 components: `Tag`, `Timeline`, `DescriptionList`, `Meter` and `Kbd`. |
| 0.11.0 | 44 components: `Calendar`, the first of the showcase set. |
| 0.12.0 | 45 components: `DatePicker`, the second of the showcase set. |

## In flight

### 0.13.0: TreeView (showcase 3 of 4)

Design: `docs/design/2026-12-04-showcase-tree-view.md`.

- `TreeView`: `role="tree"` with roving focus, arrow and Home/End movement,
  expand and collapse with ArrowRight and ArrowLeft, and one selected node.
- `tree-model` gains `flattenVisible` to project the nested data into the
  visible rows.

The showcase set is hand-rolled, one PR and one version per component, to keep
the zero runtime dependency and a reviewable diff. `DataGrid` is next.

## Next

Order is a proposal, not a commitment. Each batch starts with its own design
doc and may reorder if a consumer needs one piece earlier.

### Showcase

- `DataGrid`: table with sortable headers, row selection and keyboard cell
  movement.

Each remaining showcase component is a multi-round build with its own
semantics; none ships without a browser pass on keyboard navigation.

## Rules for adding a batch

- One design doc under `docs/design/`, dated, with contracts and non-goals.
- One PR, one version bump, one changelog section.
- No new runtime dependency without a one-line justification in the PR.
- No new design token without a token decision recorded in the design doc.
- The component count claims in `README.md` and `/components` move in the same
  commit as the exports, because `src/lib/count-claims.test.ts` gates them.

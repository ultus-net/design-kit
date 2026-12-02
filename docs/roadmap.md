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

## In flight

### 0.9.0: overlays and foundations

Design: `docs/design/2026-12-02-overlays-batch.md`.

- `ContextMenu`: pointer and keyboard context menu over a region snippet.
- `HoverCard`: delayed hover and focus card, non-interactive, with flip.
- `ScrollArea`: named scroll region with a token-styled scrollbar.
- `Separator`: horizontal and vertical rule with the correct ARIA role.

`Popover`'s flip logic moves to `placement.ts` in this batch, so `Popover` and
`HoverCard` share one anchored-position contract.

## Next

Order is a proposal, not a commitment. Each batch starts with its own design
doc and may reorder if a consumer needs one piece earlier.

### Data display

- `Tag`: removable label chip with an optional dismiss button.
- `Timeline`: ordered events with a marker, title, time and body.
- `DescriptionList`: key and value pairs for record summaries.
- `Meter`: `role="meter"` bar with low, high and optimum thresholds.
- `Kbd`: keyboard key cap that reads from the same type scale as body text.

### Showcase

- `Calendar`: month grid with roving focus, selectable days and a labelled
  heading.
- `DatePicker`: `Calendar` in a `Popover`, with a text input and a parsed date.
- `TreeView`: `role="tree"` with arrow navigation, expanded state and one
  selected node.
- `DataGrid`: table with sortable headers, row selection and keyboard cell
  movement.

Each showcase component is a multi-round build with its own semantics; none
ships without a browser pass on keyboard navigation.

## Rules for adding a batch

- One design doc under `docs/design/`, dated, with contracts and non-goals.
- One PR, one version bump, one changelog section.
- No new runtime dependency without a one-line justification in the PR.
- No new design token without a token decision recorded in the design doc.
- The component count claims in `README.md` and `/components` move in the same
  commit as the exports, because `src/lib/count-claims.test.ts` gates them.

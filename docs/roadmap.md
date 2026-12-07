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
| 0.13.0 | 46 components: `TreeView`, the third of the showcase set. |
| 0.14.0 | 47 components: `DataGrid`, the fourth and last of the showcase set. |
| 0.15.0 | Examples track: the gallery and the Operations dashboard under `src/routes/examples/`, no component change. |
| 0.16.0 | 52 components: `Spinner`, `Link`, `VisuallyHidden`, `Stepper` and `AlertDialog`. |
| 0.17.0 | Examples track: the Intake receiving flow and the Settings page under `src/routes/examples/`, no component change. |
| 0.18.0 | Examples track: the Orders console and the Sales stats dashboard under `src/routes/examples/`, plus uniform `AppShell` padding and a cleaner `Switch`. |

## In flight

Nothing in flight. The next batch starts with its own design doc.

## Next

### 0.19.0: components batch

`Toolbar`, `PageHeader`, `SearchField` and `TagInput`, and the private route
header retired. Design: `docs/design/2026-12-08-dashboard-primitives-batch.md`.

### 0.20.0: examples track

The company-email sign-in entry that every internal flow sits behind, as a
scene under `src/routes/examples/`. Design pending.

### 0.21.0: components batch

`Sparkline` and `BarChart`, dependency-free and token-only. Design pending.

### Backlog

`AspectRatio`, `CodeBlock` and `CopyButton`, from the deferred 0.19.0 set.

## Rules for adding a batch

- One design doc under `docs/design/`, dated, with contracts and non-goals.
- One PR, one version bump, one changelog section.
- No new runtime dependency without a one-line justification in the PR.
- No new design token without a token decision recorded in the design doc.
- The component count claims in `README.md` and `/components` move in the same
  commit as the exports, because `src/lib/count-claims.test.ts` gates them.

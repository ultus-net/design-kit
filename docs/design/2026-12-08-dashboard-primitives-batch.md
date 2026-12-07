# Design Kit 0.19.0: dashboard primitives

Date: 2026-12-08
Status: proposed
Supersedes: the deferred 0.19.0 set in `docs/roadmap.md`

## Context

Five example scenes compose internal-tool screens from the public kit. Each one
rebuilds a page header, a dense action row, a search field and removable filter
chips by hand. `PageHeader` exists only as a private route partial imported by
twelve documentation routes, so a consumer cannot render it. `Toolbar`,
`SearchField` and `TagInput` do not exist.

The operator asked for a suite that comfortably builds internal SaaS products
and dashboards. Charts are in scope for a later iteration, and every example
flow is expected to sit behind a company-email sign-in.

## Goals

- Export `Toolbar`, `PageHeader`, `SearchField` and `TagInput`.
- Delete the private `_PageHeader.svelte` partial and migrate every route.
- Give each component typed props, token-only CSS, a behavioural test and a
  demo on `/components`.
- Keep every gate: vitest, svelte-check, contrast and the static build.

## Non-goals

- The chart primitives, the auth entry scene and the dashboard overview scene.
- A toolbar overflow menu, asynchronous search suggestions, a tag option list,
  RTL arrow semantics and any new token or dependency.

## Components

### `Toolbar`

`role="toolbar"` with a required `label`. Roving tabindex over the buttons,
links and selects it contains: one tab stop, ArrowRight and ArrowLeft move with
wrap, Home and End jump. A disabled item is skipped and a nested input keeps its
own arrow keys.

### `PageHeader`

The public form of the private partial: `eyebrow`, `title`, `lede` and an
optional `actions` snippet. The markup and CSS move unchanged, so every route
renders the same heading.

### `SearchField`

A labelled native `type="search"` input with a bindable `value`, optional
`hint`, a clear button shown only when the value is non-empty, and an
`onsearch` callback on Enter. Clearing the field calls `onclear`.

### `TagInput`

A labelled chip field over a bindable `string[]`. Enter or comma adds a trimmed
value, a duplicate is ignored, Backspace on an empty input removes the last
chip, and each chip's dismiss control removes that chip. Every mutation calls
`onchange` with the new array.

## Phasing

| Version | Scope |
| --- | --- |
| 0.19.0 | This batch: four exports, private header deleted |
| 0.20.0 | Auth entry example |
| 0.21.0 | `Sparkline` and `BarChart` |

## Acceptance

- Exports 52 -> 56 and every count claim reads fifty-six.
- Seventeen new tests; the four gates green.
- `grep -rn "_PageHeader" src/` prints nothing.
- Each new component's test fails when its markup is removed.
- `/components` renders every new demo at 390 and 1440 without overflow.

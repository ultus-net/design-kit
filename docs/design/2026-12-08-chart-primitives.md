# Design Kit 0.21.0: chart primitives

Date: 2026-12-08
Status: proposed
Batch: 0.21.0 components

## Context

The operator put dependency-free charts in scope for internal dashboards. The kit
exports `Stat`, `Progress` and `Meter`, but no trend or ranked-comparison
primitive, so a dashboard either hand-rolls SVG or imports a chart library. A
library is a new dependency and a new styling system; the kit needs two small
primitives that use the existing tokens.

## Goals

- Export `Sparkline` and `BarChart` with typed props and tokens-only CSS.
- Keep both dependency-free and canvas-free.
- Give each a behavioural sibling test and a `/components` demo.
- Move exports 56 -> 58 and every count claim to fifty-eight.

## Non-goals

- Axes, gridlines, tooltips, legends, animation and responsive breakpoints.
- A data-table fallback, a new token and a new dependency.
- The dashboard overview scene.

## Components

### `Sparkline`

An SVG `role="img"` with a required `label`. `values` is a `number[]`; finite
values map onto a `width` x `height` viewBox, with the minimum at the bottom and
the maximum at the top. A single value, or an empty series, draws a flat midline
so the component still renders. Non-finite entries are dropped. `tone` selects
the accent, success, warning or danger stroke.

### `BarChart`

A `role="group"` with a required `label`. `data` is `{ label, value }[]`. Each row
prints its label and formatted value, and the track is decorative. Widths divide
by an explicit positive `max`, or by the largest positive value, and clamp at 100
percent. Zero, negative and non-finite values render zero width rather than
`NaN`. `format` replaces the printed value.

## Contract

- No new token and no dependency. Both components use the existing colour,
  space, radius and type tokens.
- Both carry an accessible name; the chart interiors are decorative.
- Failure contract: none. Pure render from props, no fetch, storage or write path.

## Acceptance

- Nine new tests: four for `Sparkline`, five for `BarChart`.
- Exports 58; every count claim reads fifty-eight.
- `npm test`, `npm run check`, `npm run contrast` and `npm run build` stay green.
- Removing either component's central computation fails its sibling test.

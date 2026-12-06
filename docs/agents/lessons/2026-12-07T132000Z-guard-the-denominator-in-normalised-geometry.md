# L030 — Guard the denominator, and pin the geometry as an exact string

Date: 2026-12-07
Iteration: campaign 9, n=30 (`feature/chart-primitives`)
Status: admitted

## Lesson

- L030 — a component that normalises data into geometry must guard the
  denominator, not the numerator. When the scale collapses (no positive value,
  one point, an empty series), return a defined shape instead of dividing by
  zero, and assert the exact geometry string in the test. (evidence: n=30
  `BarChart` returns `0%` for a zero ceiling and the test asserts `0%`, `0%` and
  `innerHTML` contains no `NaN`; `Sparkline` returns a flat midline for one or
  zero points and the tests assert `0,10 100,10`.)

## What happened

`BarChart` divides a value by a ceiling that is either an explicit max or the
largest positive value. With all-zero or negative data the ceiling is `0`, and a
naive `(value / ceiling) * 100` yields `NaN` or `Infinity` inside a style
attribute. The guard returns `0%` before the division. `Sparkline` has the same
shape: with fewer than two points there is no span, so it renders a flat midline
instead of an empty polyline.

The tests pin the exact strings (`0,20 50,10 100,0`, `0%`, `25%`, `50%`,
`100%`) rather than recomputing them from the component's formula. A test that
mirrors the implementation cannot catch a wrong formula.

## Applicability conditions

- Applies to any normalised geometry: sparklines, bar widths, progress fills,
  gauges, heat cells and layout percentages.
- Put the guard at the denominator. Guarding the numerator (`value <= 0`) still
  leaves `value / 0` reachable for a positive value and an empty scale.
- Define the collapsed state once: a flat midline, a zero bar, an empty track.
  Write that choice in the contract so the reviewer can check it.
- Assert exact output. A tolerance or a recomputed expectation hides the
  off-by-one and the `NaN`.
- Keep the test input small enough to compute by hand: one, two and three points
  are enough to pin the mapping and both collapses.

## Why it is admitted

Two sabotages failed the named tests: replacing the point string with `0,0`
failed the mapping and non-finite tests, and replacing the width ratio with
`100` failed the proportional-width and explicit-max tests. The zero-ceiling
test also asserts the rendered markup has no `NaN`. The reviewer's concern that
the `value <= 0` clamp was broader than the contract did not reproduce: the
design doc names zero, negative and non-finite values as the collapsed case.

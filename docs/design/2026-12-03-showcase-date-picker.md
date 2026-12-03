# Design: showcase 2, DatePicker (0.12.0)

Date: 2026-12-03
Status: approved
Batch: second of the showcase set, hand-rolled, one PR per component

## Context

0.11.0 shipped `Calendar`. `DatePicker` builds on it, as the 0.11.0 design
promised: the Calendar `min`/`max` bounds deferred there land here. The kit
already has the other two primitives this needs, `Input` and `Popover`, so the
pick is mostly composition plus a strict parse and focus contract.

## Goals

- Ship `DatePicker` with a typed `Props`, token-only CSS, plain markup, a
  behavioural test, a demo and a `/components` section.
- Compose `Input`, `Popover` and `Calendar` rather than re-implement a popover.
- Add `min` and `max` bounds to `Calendar`: out-of-range days are disabled and
  keyboard movement clamps to the range.
- Add no runtime dependency and no new design token. Move the component count
  44 to 45.

## Non-goals

- No time, timezone or instant handling. A value is a calendar date
  (`YYYY-MM-DD`).
- No locale or i18n. English month and weekday names, from `calendar-model`.
- No natural-language parsing. The text field accepts ISO `YYYY-MM-DD` and
  nothing else; the calendar is the primary input.
- No custom display format, no date range, no multiple selection.
- No inline calendar. The calendar always opens in a `Popover`.

## Component contract

### Props

- `label: string`: the accessible name of the field.
- `value?: string`: bindable, the selected date as `YYYY-MM-DD`, `''` when
  empty.
- `min?: string`, `max?: string`: optional inclusive ISO bounds.
- `weekStartsOn?: 0 | 1`: forwarded to `Calendar`, default `1` (Monday).
- `onSelect?: (iso: string) => void`: called when a valid date is chosen or
  typed.
- `placeholder?: string`: defaults to `YYYY-MM-DD`.
- `name?: string`: forwarded to the input for form posts.

### Behaviour

- The text input shows the current `value`, or an empty field.
- Typing an ISO date that parses and falls inside `[min, max]` sets `value` and
  calls `onSelect`. An empty field clears `value`.
- On blur or Enter, a non-empty value that fails to parse, or falls outside the
  bounds, shows an error and does not change `value`.
- A `Choose date` button opens the `Popover`. Selecting a day sets `value`,
  closes the popover and returns focus to the input.
- Escape closes the popover and returns focus to the input. An outside pointer
  closes it. Both follow the `Popover` contract.
- In the calendar, days outside `[min, max]` are disabled, and arrow, Home,
  End, PageUp and PageDown movement clamps to the range so the roving tab stop
  is never a disabled day.

### Semantics

- The text field is a labelled `Input`; an invalid entry sets `aria-invalid`
  and an error message through `Input`.
- The toggle button carries `aria-haspopup="dialog"` and `aria-expanded` (built
  into `Popover`).
- The calendar grid keeps its own `label`, for example `Delivery date calendar`.
- The `Popover` content is a non-modal dialog named after the field.

### Model

- `calendar-model.ts` gains a pure `compareIsoDates(a, b)` and a
  `clampIsoDate(iso, min, max)` helper, each with a unit test.
- `Calendar.svelte` gains optional `min` and `max`, computed into ISO bounds and
  applied to rendering and movement.

## Shared conventions

- One component per file, one test beside it, one demo, one `/components`
  section.
- Exports in `src/lib/index.ts` in alphabetical order.
- CSS class prefix `fw-`, BEM suffixes, tokens only.
- Failure contract: local UI state only. A pick invokes a caller callback and
  sends nothing. No write, send or delete path is added.

## Phasing

| Step | Scope |
| --- | --- |
| 1 | Design doc and `docs/roadmap.md` (also move 0.11.0 to shipped) |
| 2 | `calendar-model` range helpers and `Calendar` bounds, with tests |
| 3 | `DatePicker.svelte` and its behavioural test |
| 4 | Demo, export, `/components` section, count 44 to 45, CHANGELOG, 0.12.0 |
| 5 | Gates, browser pass, review, one PR |

## Risks

- Focus survives a close: the popover returns focus to its own trigger, but a
  date picker should return it to the text input. The pick handles Escape and
  selection on the content and focuses the input, then lets `Popover` close.
- The popover content sits inside a `Popover` wrapper that closes on an outside
  pointer. Selecting a day is inside that wrapper, so the pick closes
  explicitly after the selection.
- Bounds clamp rather than skip, so a key at the edge is a no-op instead of a
  jump. That is simple and predictable; the alternative needs a skip loop that
  can overshoot.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast` and `npm run build` pass.
- A browser pass confirms: open, pick, close and focus back on the input; an
  out-of-range day is disabled; Escape closes; typing a valid date updates the
  calendar; typing junk shows an error.
- `/components` prerenders the DatePicker section at desktop and narrow width.
- No new dependency, token or colour pair.

# Design: showcase 1, Calendar (0.11.0)

Date: 2026-12-03
Status: approved
Batch: first of the showcase set, hand-rolled, one PR per component

## Context

0.10.0 closed the data display batch. The showcase set is the last roadmap
group: `Calendar`, `DatePicker`, `TreeView` and `DataGrid`. The operator chose
to hand-roll these one PR at a time, so the kit keeps zero runtime dependency
and every diff stays reviewable. `Calendar` ships first because `DatePicker`
builds on it.

## Goals

- Ship `Calendar` with a typed `Props`, token-only CSS, plain markup, one
  behavioural test, one demo and one `/components` section.
- Add no runtime dependency and no new design token. Keep the contrast count
  at 186 and move the component count 43 to 44.
- Implement the keyboard contract: roving focus, arrow keys, Home and End,
  PageUp and PageDown, Enter and Space to select.
- Implement the semantics: `role="grid"`, weekday column headers,
  `aria-selected` on the selected cell, and a live month heading.

## Non-goals

- No `min`/`max` range and no disabled dates in v1. `DatePicker` adds bounds.
- No multiple months, year picker or month picker.
- No locale or i18n. v1 uses English month and weekday names.
- No time or timezone handling. A date is a calendar date (`YYYY-MM-DD`), not
  an instant.
- No "today" shortcut button in v1.

## Component contract

### Props

- `label: string`: the accessible name of the calendar.
- `value?: string`: bindable, the selected date as `YYYY-MM-DD`.
- `weekStartsOn?: 0 | 1`: Sunday or Monday, default `1` (Monday).
- `onSelect?: (iso: string) => void`: called when a day is selected.

### Behaviour

- The visible month is the month of the focused day. The focused day starts at
  `value` when it is a valid date, otherwise today.
- The previous and next header buttons and PageUp and PageDown change the
  month, clamping the day to the target month length.
- Arrow Left and Right move one day. Arrow Up and Down move one week. Both wrap
  across month boundaries.
- Home and End move to the first and last day of the focused week.
- Enter and Space select the focused day through the native button click: set
  `value` and call `onSelect`.
- Clicking a day selects it and moves focus there.
- When a parent changes `value` after mount, the view moves to that month
  without moving DOM focus, so controlled usage stays in sync.
- Exactly one day button has `tabindex="0"`; the rest are `-1`.
- Days from the adjacent months render muted and stay selectable. Selecting one
  moves the view to that month.
- The grid always renders six weeks, forty-two cells, so paging months does not
  change its height.

### Semantics

- A `role="group"` named by `label`.
- The month heading is a polite live region, for example "December 2026".
- A `table role="grid"` named by `label`. Weekday headers are
  `<th scope="col">` wrapping an `<abbr title>`.
- Each day is a button inside a gridcell. The gridcell carries
  `aria-selected`.
- Each day button has a full accessible name, for example
  "Thursday 3 December 2026". Today carries `aria-current="date"`.
- The header arrow glyphs are `aria-hidden`.

### Model

- Pure helpers live in `calendar-model.ts`: parse and format an ISO date and
  month, `daysInMonth` with leap years, weekday, `addDays`,
  `addMonthsClamped`, `buildMonthGrid`, month label, day label and the weekday
  headers. The helpers get their own unit test.

## Shared conventions

- One component per file under `src/lib/components/`, one test beside it, one
  demo under `src/routes/_demos/`, one section on `/components`.
- Exports in `src/lib/index.ts` in alphabetical order.
- CSS class prefix `fw-`, BEM suffixes, tokens only.
- No component reads `process.env`; no component adds a network path.
- Failure contract: local UI state only. Selection invokes a caller callback
  and sends nothing. No write, send or delete path is added.

## Phasing

| Step | Scope |
| --- | --- |
| 1 | Design doc and `docs/roadmap.md` |
| 2 | `calendar-model.ts` and its unit test |
| 3 | `Calendar.svelte` and its behavioural test |
| 4 | Demo, export, `/components` section, count 43 to 44, CHANGELOG, 0.11.0 |
| 5 | Gates, browser pass, review, one PR |

## Risks

- Month-boundary focus is the subtle part. A key that crosses a month must
  re-render the grid and then move DOM focus. The mitigation is `tick()` then a
  query by `data-iso`, with a test that crosses the boundary.
- The default "today" can differ between the prerender and the client only
  across a midnight boundary. Tests pass a fixed value, and the demo passes a
  fixed value.
- English-only names are a deliberate v1 limit. A later decision adds locale
  props without changing the keyboard contract.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast` and `npm run build` pass.
- A browser pass confirms arrow keys, Home and End, PageUp and PageDown and
  Enter selection, including a month boundary.
- `/components` prerenders the Calendar section at desktop and narrow width.
- No new dependency, token or colour pair.

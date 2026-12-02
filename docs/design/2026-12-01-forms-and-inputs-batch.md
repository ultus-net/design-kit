# Design: forms and inputs batch (0.8.0)

Date: 2026-12-01
Status: approved
Batch: after the 29-component range shipped at 0.7.0

## Context

`docs/design/2026-11-26-design-kit-shape-and-components.md` closed the first
component plan at 29 components and version 0.7.0. The kit has form primitives
(`Input`, `Select`, `Textarea`, `Checkbox`, `RadioGroup`, `Switch`, `Field`),
chrome (`Menu`, `Dialog`, `Drawer`, `Tooltip`, `Tabs`), and advanced pieces
(`Accordion`, `Progress`, `Avatar`, `CommandPalette`), but no range control, no
stepped number entry, no file picker, no segmented choice, and no anchored
overlay primitive outside a menu.

This batch adds those five and opens the next roadmap in `docs/roadmap.md`.

## Goals

- Ship `Slider`, `NumberInput`, `FileInput`, `SegmentedControl` and `Popover`
  with the same contract as every existing component: typed `Props`, token-only
  CSS, plain markup, one behavioural test and one demo.
- Add no runtime dependency and no new design token.
- Make `Popover` the shared anchored-overlay base that later batches reuse.
- Record the remaining batches in `docs/roadmap.md` and link it from the README.

## Non-goals

- No drag-and-drop file zone and no upload transport in `FileInput`.
- No modal, focus trap or nested popover behaviour in `Popover`.
- No date, grid or tree semantics; those stay in the showcase batch.
- No new colour pair, so `npm run contrast` stays at 186.

## Component contracts

### Slider

- Native `input[type=range]` with `label`, `hint`, optional `error`.
- `$bindable value: number`, `min`, `max`, `step`, `disabled`, optional
  `showValue` readout and `formatValue`.
- Track and thumb styled for WebKit and Firefox from tokens; focus ring matches
  the other form controls.
- Test: label association, the min/max/step attributes, the readout tracking the
  value, a formatter, and disabled forwarding. Arrow, Home and End behaviour is
  native and is checked in the browser pass.

### NumberInput

- Native `input[type=number]` with decrement and increment buttons.
- `$bindable value: number`, `min`, `max`, `step`, `disabled`, `label`, `hint`,
  optional `error`.
- Stepping clamps at each bound, and the buttons disable at the bound they
  would cross. A typed value is clamped on `change`.
- Test: step up and down, clamp at `max` and `min`, a typed out-of-range value
  clamps on change, the label names the input, disabled blocks both paths.

### FileInput

- Native `input[type=file]` visually behind a label button, so the native picker
  and its keyboard path stay intact.
- `multiple` and `accept` forwarded, `label`, `hint`, optional `error`.
- Selected names listed below the control, with a clear action that resets the
  input. No drag-and-drop, no upload, no file reading.
- Test: the label names the input, `multiple` and `accept` reach it, the
  list shows the chosen names, clear empties the list and the input, and a
  disabled control disables both the picker button and the native input.

### SegmentedControl

- `role="radiogroup"` of `role="radio"` buttons with roving tabindex.
- `options: { value, label, disabled? }[]`, `$bindable value`, `label`,
  `disabled`, optional `name`.
- ArrowLeft and ArrowUp move to the previous option, ArrowRight and ArrowDown
  to the next, Home and End to the ends, and the move selects. With `name`, a
  hidden input carries the value into a form.
- Test: arrows move and select, Home and End reach the ends, one option is
  checked, the hidden input carries the value, disabled options are skipped.

### Popover

- Snippets for the trigger and the content: `trigger` and `children`.
- `$bindable open`, `placement` of `top`, `bottom`, `start` or `end`, and an
  optional `label` for the content region.
- The trigger owns `aria-expanded` and `aria-controls`, the content is a
  non-modal `role="dialog"` with the trigger label as its accessible name,
  Escape and an outside pointerdown close, and Escape returns focus to the
  trigger. Positioning uses `getBoundingClientRect` and absolute CSS offsets,
  with a flip when the preferred side has no room.
- Non-modal: the content manages its own focus, and the component never traps
  it.
- Test: the trigger opens and closes, Escape closes and restores focus, an
  outside pointerdown closes, an inside pointerdown does not, ARIA wiring holds
  and the flip chooses the opposite side when the preferred side has no room.

## Shared conventions

- One component per file under `src/lib/components/`, one test beside it, one
  demo under `src/routes/_demos/`, one section on `/components`.
- Exports in `src/lib/index.ts` in alphabetical order.
- CSS class prefix `fw-`, BEM suffixes, tokens only, `:focus-visible` ring.
- No component reads `process.env`; no component adds a network path.
- Failure contract: local UI state only. `FileInput` emits a `FileList` and
  never uploads; `Popover` has no network path. No write, send or delete path is
  added.

## Phasing

| Step | Scope |
| --- | --- |
| 1 | Design doc and `docs/roadmap.md` |
| 2 | `Slider`, `NumberInput`, `FileInput`, `SegmentedControl` with tests and demos |
| 3 | `Popover` with test and demo |
| 4 | Exports, `/components` sections, README count 29 to 34, CHANGELOG, 0.8.0 |
| 5 | Gates, browser pass, review, one PR |

## Risks

- Range styling differs per engine. The mitigation is both pseudo-element sets
  and a browser pass, not a jsdom assertion.
- Popover geometry cannot be proven in jsdom. The test asserts the chosen side
  from a mocked `getBoundingClientRect`; the browser pass checks the visual
  result at desktop and narrow width.
- The component count is gated by `src/lib/count-claims.test.ts`; the README and
  `/components` ledes must move to 34 in the same commit as the exports.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast`, `npm run build` pass.
- `/components` renders every new section at desktop and narrow width, and each
  control works by keyboard alone.
- No new dependency, no new token, no new colour pair.
- `docs/roadmap.md` lists the shipped baseline and the three later batches.

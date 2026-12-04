# Design: flow and utility batch (0.16.0)

Date: 2026-12-04
Status: approved
Batch: first components batch after the examples track, one PR and one version

## Context

0.15.0 shipped the examples track at 47 components. The operator asked for more
components and examples, and the kit is expected to be vendored into a company
repo. Vendoring raises the bar for the primitives an internal app reaches for
first: a loading indicator, a styled anchor, an accessibility utility, a
multi-step indicator and an interruptive confirmation. The next example batch
(Intake and Settings) needs all five.

The kit stays zero runtime dependency beyond Svelte. No new design token and no
new colour pair. The component count moves 47 to 52.

## Goals

- Ship `Spinner`, `Link`, `VisuallyHidden`, `Stepper` and `AlertDialog`.
- Give each a typed `Props`, token-only CSS, one behavioural test beside it, one
  demo and one `/components` section.
- Keep the public API usable when the repo is copied: no client names, no
  private imports, no build step beyond the existing one.
- Move the count claims from forty-seven to fifty-two in the same commit as the
  exports.

## Non-goals

- No icon set. Glyphs stay text or CSS shapes until a dedicated batch.
- No `Toolbar`, `AspectRatio`, `CodeBlock` or `CopyButton` in this batch.
- No promise-based `confirm()` helper. `AlertDialog` is declarative with a
  bindable `open`, like `Dialog`.
- No focus trap beyond the native `<dialog>` element.
- No async state management in `Spinner`. It is presentational.
- No new component count beyond five, no new dependency and no new token.

## Component contracts

### Spinner

- Props: `size?: 'sm' | 'md' | 'lg'` (default `md`), `label?: string` (default
  `Loading`).
- Renders `<span role="status" aria-label={label}>` with a ring span that is
  `aria-hidden="true"`.
- The ring uses `currentColor`, a transparent right border and a rotation
  animation built from `--fw-motion-slow`. At
  `prefers-reduced-motion: reduce` the animation slows to 2s, matching
  `Button`.
- A consumer that already names the busy region may pass an empty `label`; the
  ring stays hidden from assistive technology either way.

### Link

- Props: `href: string`, `variant?: 'default' | 'subtle'` (default `default`),
  `external?: boolean` (default `false`), `children: Snippet` and a rest bag for
  `aria-current`, `target` and other anchor attributes.
- Renders a native `<a>` with the `fw-link` class. `external` adds
  `target="_blank"` and `rel="noreferrer noopener"`. Explicit `href` and
  `target` win over the rest bag.
- Token-only colour, underline offset and a `--fw-focus` focus ring. The
  `subtle` variant uses `--fw-text-muted` until hover.

### VisuallyHidden

- Props: `tag?: 'span' | 'div'` (default `span`), `children: Snippet`.
- Renders the chosen element with the `fw-visually-hidden` class: absolute,
  1px, `clip-path: inset(50%)`, nowrap and no margin or padding.
- The utility is for labels and skip text. It never hides focusable content; a
  focused child stays in the viewport because the class is not applied to it.

### Stepper

- Props: `label: string`, `steps: Step[]`, `current: string`,
  `orientation?: 'horizontal' | 'vertical'` (default `horizontal`).
- `Step` is `{ id: string; label: string; description?: string }`.
- Renders `<ol aria-label={label}>` with one `<li>` per step. The current step
  carries `aria-current="step"`. Each step carries
  `data-status="complete" | "current" | "upcoming"` from its index against
  `current`.
- A `current` id that matches no step leaves every step `upcoming` and sets no
  `aria-current`. The component never throws on unknown ids.
- The horizontal rail spans the first marker to the last marker, so it ends on
  the same margins as the content around it. The completed portion fills to the
  current marker.
- Display only. Navigation stays with the caller (`Button` in the example). The
  marker is `aria-hidden="true"` so the step label is the only announced text.

### AlertDialog

- Props: `id: string`, `open?: boolean` (bindable, default `false`),
  `title: string`, `description?: string`, `confirmLabel?: string` (default
  `Confirm`), `cancelLabel?: string` (default `Cancel`),
  `variant?: 'default' | 'danger'` (default `default`),
  `onconfirm?: () => void`, `oncancel?: () => void`, `children?: Snippet`.
- Renders a native `<dialog role="alertdialog">` named by the title and described
  by the description when present. It opens through `syncDialogModal`, the same
  helper `Dialog` uses.
- The body carries the title, the optional description and the optional
  children. The actions are a secondary cancel `Button` and a primary or danger
  confirm `Button`.
- Confirm calls `onconfirm`, cancel calls `oncancel`, and both close. Escape
  closes and counts as cancel. A backdrop click does not close the dialog, which
  is the native default and the alert-dialog contract.
- A `resolved` flag prevents a double `oncancel` when a button closes the dialog
  and the native `close` event follows.

## Shared conventions

- One component per file, one test beside it, one demo under
  `src/routes/_demos/`, one `/components` section.
- Exports in `src/lib/index.ts` in alphabetical order.
- CSS class prefix `fw-`, BEM suffixes, tokens only.
- Failure contract: local UI state only. `AlertDialog` invokes a caller callback
  and sends nothing. No write, send or delete path is added.

## Phasing

| Step | Scope | Acceptance |
| --- | --- | --- |
| 1 | This design doc and the roadmap entry | Doc names the five contracts and the count move |
| 2 | `Spinner`, `Link`, `VisuallyHidden` with tests and demos | Unit tests pass for each |
| 3 | `Stepper` with test and demo | Status and `aria-current` tests pass |
| 4 | `AlertDialog` with test and demo | Confirm, cancel and Escape tests pass |
| 5 | Exports, `/components` sections, count 52, CHANGELOG, version, README | `count-claims.test.ts` passes |
| 6 | Gates, browser pass, review, one PR | 186 pairs, 0 errors, 0 console errors |

## Risks

- The native dialog is not implemented in jsdom. `AlertDialog.test.ts` defines
  `showModal` and `close` before each render, as `Dialog.test.ts` does.
- The `close` event fires after a button closes the dialog. The `resolved` flag
  prevents a second `oncancel`.
- A rest bag on `Link` can override `href` if spread after it. Spread it first.
- `Stepper` on a narrow viewport can crowd labels. The horizontal layout wraps
  to the vertical stack at 640px.
- `Spinner` animation without a reduced-motion branch fails the motion rule.
  Slow it under the media query.
- The count claims live in five strings. Update README, the home page twice, the
  Components lede and the Separator demo in the wiring commit.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast` and `npm run build` pass.
- `Spinner`, `Link`, `VisuallyHidden`, `Stepper` and `AlertDialog` render on
  `/components` at 1440 and 420 without page overflow.
- A browser pass confirms: the Spinner rotates and slows under reduced motion,
  the Link shows a focus ring, the Stepper marks complete, current and upcoming,
  and the AlertDialog opens, confirms, cancels and closes on Escape with no
  console errors.
- The export count is 52. No new dependency, token or colour pair.

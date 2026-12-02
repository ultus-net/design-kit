# Design: data display batch (0.10.0)

Date: 2026-12-03
Status: approved
Batch: after the overlays batch shipped at 0.9.0

## Context

0.9.0 closed the overlay set. The kit has form controls, chrome, advanced
pieces and overlays, but no lightweight data-display pieces: nothing for a
removable filter chip, an event history, a record summary, a threshold gauge
or a keyboard key cap. The roadmap names these five as the data display batch.

This batch adds them on the same contract as every existing component.

## Goals

- Ship `Tag`, `Timeline`, `DescriptionList`, `Meter` and `Kbd` with a typed
  `Props` interface, token-only CSS, plain markup, one behavioural test and one
  demo.
- Add no runtime dependency and no new design token.
- Keep the contrast count at 186 and move the component count 38 to 43.

## Non-goals

- No rich snippets inside `Timeline` or `DescriptionList`; text fields only.
- No sorting, grouping or virtualisation in `Timeline`.
- No interactive `Meter` and no tooltip on hover.
- No new colour pair; `Meter` reuses the existing success, warning and danger
  tokens, and `Tag` reuses sunken and border.

## Component contracts

### Tag

- `label: string`, `dismissible?: boolean`, `onDismiss?: () => void`.
- A neutral chip with the label and, when dismissible, a close button named
  `Remove {label}`. The glyph is `aria-hidden`.
- No variant prop in v1; a tag is one surface, and colour belongs to `Badge`.
- Test: renders the label, no button unless dismissible, the button has the
  `Remove {label}` name, clicking it calls `onDismiss`.

### Timeline

- `items: { id: string; title: string; time?: string; body?: string }[]` and
  an optional `label`.
- An ordered list, one item per event. Each item has a decorative marker, a
  title, an optional `<time>` and an optional body. The marker is
  `aria-hidden`.
- Test: the list has the label and one item per event, the time renders in a
  `time` element, and the markers are hidden from assistive technology.

### DescriptionList

- `items: { term: string; description: string }[]` and
  `layout?: 'stacked' | 'inline'`.
- A `dl` with each pair in a `div` row holding a `dt` and a `dd`, which is the
  HTML-permitted grouping form. The inline layout puts the term and the
  description on one line.
- Test: the `dl` renders one `dt` and one `dd` per pair with the right text,
  and the inline layout applies its modifier class.

### Meter

- `label`, `value`, `min` (default 0), `max` (default 100), optional `low`,
  `high`, `optimum` and `valueText`.
- A `role="meter"` div with `aria-valuemin`, `aria-valuemax`, `aria-valuenow`
  and an optional `aria-valuetext`. The value clamps to the range.
- The fill colour follows the HTML `<meter>` gauge rule. A value is good when
  it and the optimum both sit in the low band, both sit in the high band, or
  both sit between low and high. A value outside the low/high band with an
  optimum that is not in the same band is bad. Any other value is mid. The
  result is exposed as `data-state` of `good`, `mid` or `bad`, and the fill
  uses the success, warning or danger token.
- Test: the ARIA values, the clamp, the three states for low-optimum,
  high-optimum and mid-optimum configurations, and a custom `min`/`max`.

### Kbd

- `children: Snippet`.
- A `kbd` element styled from the mono face, the sunken fill, the border, a
  small radius and the smallest body size. It is not focusable.
- Test: renders a `kbd` with the key text and no tab stop.

## Shared conventions

- One component per file under `src/lib/components/`, one test beside it, one
  demo under `src/routes/_demos/`, one section on `/components`.
- Exports in `src/lib/index.ts` in alphabetical order.
- CSS class prefix `fw-`, BEM suffixes, tokens only.
- No component reads `process.env`; no component adds a network path.
- Failure contract: local UI state only. `Tag` invokes a caller callback and
  sends nothing; the other four are presentational. No write, send or delete
  path is added.

## Phasing

| Step | Scope |
| --- | --- |
| 1 | Design doc and `docs/roadmap.md` |
| 2 | `Tag`, `Timeline`, `DescriptionList`, `Kbd` with tests and demos |
| 3 | `Meter` with test and demo |
| 4 | Exports, `/components` sections, README count 38 to 43, CHANGELOG, 0.10.0 |
| 5 | Gates, prerender check, review, one PR |

## Risks

- The `Meter` state rule is easy to get subtly wrong. The mitigation is to
  encode the HTML gauge rule directly and test all three optimum bands.
- `Timeline` and `DescriptionList` accept text, not snippets, so a consumer
  with rich content is out of scope until a later decision.
- `Kbd` and `Tag` are small enough that a demo can look trivial. The demos
  still show the real cases: a filter row and a shortcut hint.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast`, `npm run build` pass.
- `/components` prerenders every new section at desktop and narrow width.
- No new dependency, no new token, no new colour pair.
- `docs/roadmap.md` moves data display to 0.10.0 and leaves showcase next.

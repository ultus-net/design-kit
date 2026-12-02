# Design: overlays and foundations batch (0.9.0)

Date: 2026-12-02
Status: approved
Batch: after the forms batch shipped at 0.8.0

## Context

0.8.0 added `Popover`, the first anchored overlay. It holds the flip logic
inline, and the roadmap names four follow-on pieces: `ContextMenu`, `HoverCard`,
`ScrollArea` and `Separator`. The kit therefore has a single overlay primitive
with no shared positioning contract, no pointer-anchored menu, no delayed hover
card, and no styled scroll region.

This batch adds the four and extracts the placement rule they share.

## Goals

- Ship `ContextMenu`, `HoverCard`, `ScrollArea` and `Separator` with the same
  contract as every existing component: typed `Props`, token-only CSS, plain
  markup, one behavioural test and one demo.
- Move the flip rule out of `Popover` into `placement.ts` as a pure function,
  so `Popover` and `HoverCard` cannot drift. `Popover`'s behaviour and tests
  must not change.
- Add no runtime dependency and no new design token.
- Keep the contrast count at 186 and the component count moving 34 to 38.

## Non-goals

- No submenus, no touch long-press and no custom menu item snippets.
- No interactive `HoverCard` content and no nested overlays.
- No virtualised scrolling and no scrollbar drag implementation; the native
  scrollbar stays.
- No new colour pair and no token change.

## Component contracts

### ContextMenu

- `items: { id, label, disabled? }[]`, `children` snippet for the region, and
  `onSelect(id)`.
- Opens on `contextmenu` at the pointer, and on Shift+F10 or the ContextMenu
  key from the focused region. The region is focusable so a keyboard user can
  open it.
- The popup clamps to the viewport, uses `role="menu"` and `role="menuitem"`,
  moves with ArrowDown/ArrowUp/Home/End, selects with Enter, closes with Escape
  or Tab, and returns focus to the region on Escape.
- Test: right-click opens at the pointer, keyboard open works, arrows move,
  Enter fires `onSelect` and closes, Escape closes and restores focus, an
  outside pointerdown closes.

### HoverCard

- Own trigger button with `label`, a `children` snippet for the card, `placement`
  and `openDelay`/`closeDelay` with sane defaults.
- Opens on pointer enter and on focus after `openDelay`, closes on pointer leave
  and blur after `closeDelay`, and closes immediately on Escape.
- Non-interactive content: `role="tooltip"`, `pointer-events: none`, and
  `aria-describedby` on the trigger while open.
- Positioning reuses `resolvePlacement` from `placement.ts`, with the same four
  sides and flip.
- Test: focus opens only after the delay, pointer leave closes after the delay,
  Escape closes at once, ARIA wiring holds, the flip picks the opposite side
  when the preferred side has no room.

### ScrollArea

- `children` snippet, `label` for the region name, optional `maxHeight`.
- A named `role="region"` with `tabindex="0"`, so keyboard users reach the scroll
  container and use the native scroll keys.
- Token-styled scrollbars through `scrollbar-width`/`scrollbar-color` and the
  WebKit pseudo-elements, plus a `:focus-visible` ring.
- Test: the region has the label and tab stop, children render, a max height is
  applied, and the focus ring class is present.

### Separator

- `orientation: 'horizontal' | 'vertical'` and `decorative?: boolean`.
- Renders `hr` with `role="separator"` and `aria-orientation` by default. In
  decorative mode it drops the separator role and hides from assistive
  technology.
- Vertical orientation draws a column rule from the border token.
- Test: default role and orientation, vertical orientation, decorative mode
  leaves no separator role.

## Shared placement module

`src/lib/components/placement.ts` exports:

- `type Placement = 'top' | 'bottom' | 'start' | 'end'`.
- `resolvePlacement(preferred, rect, viewport): Placement`, which flips to the
  opposite side only when the preferred side overflows.

`Popover` imports the type and the function. Its existing test suite, including
the mocked-rect flip case, stays unchanged and proves the refactor.

## Phasing

| Step | Scope |
| --- | --- |
| 1 | Design doc, roadmap update |
| 2 | `placement.ts`, `Popover` refactor, unchanged Popover tests |
| 3 | `ContextMenu`, `HoverCard`, `ScrollArea`, `Separator` with tests and demos |
| 4 | Exports, `/components` sections, README count 34 to 38, CHANGELOG, 0.9.0 |
| 5 | Gates, prerender check, review, one PR |

## Risks

- Timer-based hover behaviour is flaky under fake timers. The mitigation is to
  advance timers explicitly and to assert the closed state before the delay.
- Context-menu coordinates differ from jsdom defaults. The test asserts the
  chosen position from the event coordinates and the viewport clamp rule, not a
  pixel-perfect render.
- Scrollbar styling has no jsdom rendering. The test asserts structure and the
  browser pass is the visual check.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast`, `npm run build` pass.
- `Popover` tests pass unedited after the placement extraction.
- `/components` prerenders every new section; each control is reachable by
  keyboard.
- No new dependency, no new token, no new colour pair.
- `docs/roadmap.md` moves overlays to 0.9.0 and leaves data display next.

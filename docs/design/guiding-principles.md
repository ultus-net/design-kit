# Guiding principles: space and symmetry

Status: binding for the docs pages, the example scenes and the shared components.
Surfaced at `/principles` in the kit.
Added: 2026-12-04. Revised: 2026-12-04 after an adversarial review.

## Why this is a rule

The kit is minimalist. Symmetry is the load-bearing visual signal: the eye reads
an unequal inset as a defect before it reads the label. Every space decision is
either symmetrical or carries a named reason. A one-off margin is not a style
choice; it is debt that shows up as a crooked page later.

## Scope

These principles cover the docs pages and the example scenes. The navigation
rail is anchored to the left edge and is the named exception to block centring.
The content column beside it caps at `--fw-breakpoint-design` (1400px) and
centres in the remaining width. Every kit page shares one frame: the header and
top-level blocks fill that column, and prose caps at 78ch from the same start
edge. Example scenes use `AppShell`, which caps at
`--fw-breakpoint-max` and centres. When a rule says "page", it means both.

## The rules

### 1. Self-contained boxes default to equal insets

- A framed, self-contained box uses equal inline insets and equal block insets.
- Joined regions attach without a duplicated edge: an accordion summary and its
  content, a table and its caption.
- Hierarchy indentation owns the inline-start edge. TreeView keeps the inline-end
  inset fixed as depth grows.
- A bare asymmetry in a self-contained box is a defect.

### 2. One page rhythm

- Every page header adds 32px below itself: `--fw-space-5` plus
  `--fw-space-3`. The docs shell expresses it as one margin. A scene expresses
  it as the root gap plus the header margin.
- Top-level blocks repeat the header gap: 32px, `--fw-space-5` plus
  `--fw-space-3`.
- Scene headers carry `margin-block-end: var(--fw-space-3)` on top of the scene
  root gap. Every scene header text wrapper caps at `max-width: 60ch`.
- Internal reading rhythm (prose section gaps, component gaps) is a separate
  scale. It never changes the page rhythm.
- No page owns a private page-level margin. If the gap is needed, every page
  gets it.

### 3. Centre the block, not the text

- The navigation rail anchors left. It is the named exception to block
  centring.
- The docs content column caps at `--fw-breakpoint-design` and centres in the
  remaining width.
- Every kit page fills the content column with its header and top-level
  blocks. No page owns a narrower or centred frame.
- Prose caps at 78ch from the page start edge, so a reading column stays
  readable without moving the page frame.
- `AppShell` is the scene reference: `min(100%, --fw-breakpoint-max)` with
  `margin: 0 auto`.
- Left-aligned prose and form columns remain valid when their start edge aligns
  with the page grid.
- Example scenes render without the docs inner cap, so the `AppShell` chrome
  spans the viewport. Its bar caps at `--fw-breakpoint-max`.
- Centring a block and centring its text are different decisions.

### 4. Sibling cards end-align

- Cards intended to share a grid row align on the start and end edges.
- The grid's stretch behaviour sets the row height. Use `Card fill` when the
  body must distribute the surplus.
- Stacked mobile layouts are exempt.
- Reference case: the Intake Checks and Lines to count cards.

### 5. Overlays centre on the named anchor

- A popover wider than its trigger centres on its named anchor, not the trigger
  button.
- When both inline edges fit, centre on the anchor.
- On inline overflow, clamp to the viewport gutter or use a defined fallback
  alignment. "Drift" is not a behaviour.
- Flip along the preferred placement axis only when that side lacks space.
- Reference case: `DatePicker` anchors its calendar to the field row.
- Known deviation: `Popover` clamps its width but not its inline position at the
  viewport edge. Add a gutter clamp and edge tests before relying on the
  fallback.

### 6. Asymmetry needs a named affordance

- An asymmetric inset is allowed only when an affordance owns the space.
- Record the affordance and the invariant it preserves in the table below.
- Control adornments reserve trailing space while preserving the text start
  edge.
- Border compensation is required only where equal border-to-content insets are
  intended. The Alert is the worked example: a 3px accent bar replaces 1px of the
  frame, and 2px is trimmed from the start padding, so both insets measure 17px.
- Add every new exception to the table in the same change.

### 7. One type scale per page role

- Every kit page uses `PageHeader`: display-1 title, body-xxs eyebrow, body-m
  lede.
- Section headings are display-3 (`h2`) and display-4 (`h3`). The global
  stylesheet sets both.
- Narrative copy, card copy and lists use body-s at 1.5 line height.
- Supporting data uses body-xs: tables, asset cards and token lists.
- Captions, eyebrows and labels use body-xxs. An eyebrow is uppercase with
  tracking.
- Inline code is mono at 0.875em, never a fixed page size.
- Scene headers are the named exception: display-2 title with a body-s lede.

## How to check it

### Automated gates

- `npm test` asserts every scene header carries `margin-block-end:
  var(--fw-space-3)` and every header text wrapper caps at `max-width: 60ch`.
- `npm test` also asserts every kit page imports `PageHeader`, the global scale
  sets display-3 for `h2` and display-4 for `h3`, and inline code stays on the
  0.875em ratio.
- `npm test` also asserts the header and top-level blocks share
  `--docs-page-gap`, prose caps at 78ch with no auto margin, and no kit page
  declares its own `.block` frame or nav border.
- `npm run check` reports zero errors and zero warnings.
- `npm run contrast` and `npm run tokens` are unchanged.

### Manual browser review

At 1440 and 420, light and dark, plus the 900 and 767 breakpoint edges:

- the nav rail sits flush with the left edge and the content column is centred
  in the remaining width;
- page left padding equals page right padding, within 1px;
- card text insets equal left and right, within 1px;
- the header-to-content gap and the top-level block gap are 32px on every
  page, within 1px;
- every page header and top-level block shares the content column's start and
  end edges, within 1px;
- prose stops at 78ch from the page start edge, within 1px;
- every navigation item shares one box; the active item does not shift its
  text, within 1px;
- the Intake Checks and Lines to count cards share a bottom edge, within 1px;
- the DatePicker popover centre equals the field-row centre, within 1px;
- page headers, section headings, body copy and inline code match the type
  scale on every kit page;
- `document.scrollWidth` is less than or equal to the viewport width.

Screenshot review covers non-geometric visual changes. A geometry change that
cannot be measured is not done.

## Named intentional asymmetries

| Case | Affordance | Invariant preserved |
| --- | --- | --- |
| Select trailing padding | Dropdown arrow | Text start edge stays on the field inset. |
| Alert start padding | 3px status accent | Border-to-content insets both measure 17px: 14px + 3px start, 16px + 1px end. |
| Tabs bottom margin | 2px selected underline | The underline sits on the 1px list rule. |
| TreeView start padding | Hierarchy depth | The start edge encodes depth; the end inset stays fixed. |
| Accordion content | Joined to its summary | No duplicated top edge; the content keeps the summary's inline inset. |
| Tag trailing padding | Dismiss control | Non-dismissible tags use equal insets; the dismiss control owns the trailing edge. |

## Known deviations

- `Popover` does not clamp its inline position at the viewport edge. See rule 5.
- The docs pages' internal prose rhythm uses its own scale. See rule 2.

## Change log

- 2026-12-04: recorded from the Intake Checks, Orders header and DatePicker
  popover review.
- 2026-12-04: renamed from `mantra.md` to `guiding-principles.md`, surfaced at
  `/principles`, and revised after an adversarial review. The review found five
  false claims (test gate, Alert compensation, DatePicker reference, gallery
  reference, Table row) and universal rules that contradicted joined regions and
  hierarchy indentation. The Alert, gallery, DatePicker and Tag reference cases
  were fixed in the same change.

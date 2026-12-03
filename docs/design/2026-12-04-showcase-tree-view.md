# Design: showcase 3, TreeView (0.13.0)

Date: 2026-12-04
Status: approved
Batch: third of the showcase set, hand-rolled, one PR per component

## Context

0.12.0 shipped `DatePicker`, the second showcase component. `TreeView` is the
third and adds no dependency on the earlier two. The new problem is a visible
projection of a nested structure plus roving focus across it, so the pure model
is a flattening function and the component is a keyboard state machine.

## Goals

- Ship `TreeView` with a typed `Props`, token-only CSS, plain markup, a
  behavioural test, a demo and a `/components` section.
- Add a pure `tree-model.ts` with `flattenVisible` and its own unit test.
- Keep one selected node and a roving tab stop across the visible rows.
- Add no runtime dependency and no new design token. Move the component count
  45 to 46.

## Non-goals

- No async or lazy children, no loading state, no drag and drop, no
  multi-select, no checkboxes, no typeahead, no virtualisation.
- No custom icons or render props. The disclosure glyph is text, hidden from
  assistive technology.
- No controlled focus prop. Focus is internal and roving.
- No persistence of expansion. The caller owns `expanded`.

## Component contract

### Props

- `label: string`: the accessible name of the tree.
- `items: TreeNode[]`: the nested data.
- `value?: string`: bindable, the selected node id, `''` when none.
- `expanded?: string[]`: bindable, the ids of expanded parents, default `[]`.
- `onSelect?: (id: string) => void`: called when a node is selected.
- `onToggle?: (id: string, expanded: boolean) => void`: called when a parent
  expands or collapses.

### TreeNode

```ts
interface TreeNode {
  id: string;
  label: string;
  children?: TreeNode[];
}
```

Ids are caller-supplied and unique across the whole tree. A node with a
non-empty `children` array is a parent, even when all children are hidden.

### Behaviour

- Only visible rows render: roots, plus the children of every expanded parent.
- Roving focus: exactly one visible tree item has `tabindex="0"`. On mount it
  is `value` when that node is visible, otherwise the first visible node.
- A parent that sets `value` after mount moves the roving tab stop to that node
  when it is visible, without stealing DOM focus. If the node is hidden, the
  stop stays put.
- ArrowDown and ArrowUp move to the next and previous visible node. Home and
  End move to the first and last visible node.
- ArrowRight expands a collapsed parent. On an expanded parent it moves to the
  first child. On a leaf it does nothing.
- ArrowLeft collapses an expanded parent and keeps focus on it. Otherwise it
  moves to the parent. On a root leaf it does nothing.
- Enter or Space selects the focused node: sets `value` and calls `onSelect`.
  Space prevents the page scroll.
- Clicking a row selects it. Clicking the disclosure glyph toggles the parent
  without selecting it. A toggle updates `expanded` and calls `onToggle`.
- When a toggle or a parent-driven `expanded` change hides the focused node,
  focus moves to the nearest visible ancestor, or the first visible node.
- An empty `items` array renders a muted `No items.` paragraph instead of the
  tree.

### Semantics

- The list carries `role="tree"` and `aria-label={label}`.
- Each visible row carries `role="treeitem"`, `aria-level` (one-based),
  `aria-setsize`, `aria-posinset`, `aria-selected`, and `tabindex`.
- Parents also carry `aria-expanded`. Leaves omit it.
- The disclosure glyph is `aria-hidden="true"`. Expansion stays keyboard
  reachable through ArrowRight and ArrowLeft, so the glyph is a pointer
  affordance, not a second focus stop.
- The selected row uses the accent pair, the focus ring uses `--fw-focus`.

### Model

- `tree-model.ts` exports `TreeNode`, `VisibleNode` and
  `flattenVisible(items, expanded)`.
- `VisibleNode` adds `depth` (zero-based), `parentId`, `hasChildren`,
  `expanded`, `posinset` (one-based) and `setsize`.
- `flattenVisible` walks depth first in array order and includes a child only
  when every ancestor is expanded. Unknown ids in `expanded` are ignored.
- The component derives its visible rows from `flattenVisible` and does not
  re-walk the tree itself.

## Shared conventions

- One component per file, one test beside it, one demo, one `/components`
  section.
- Exports in `src/lib/index.ts` in alphabetical order.
- CSS class prefix `fw-`, BEM suffixes, tokens only.
- Failure contract: local UI state only. A selection or toggle invokes a
  caller callback and sends nothing. No write, send or delete path is added.

## Phasing

| Step | Scope |
| --- | --- |
| 1 | Design doc and `docs/roadmap.md` (move 0.12.0 to shipped) |
| 2 | `tree-model.ts` and its unit test |
| 3 | `TreeView.svelte` and its behavioural test |
| 4 | Demo, export, `/components` section, count 45 to 46, CHANGELOG, 0.13.0 |
| 5 | Gates, browser keyboard pass, review, one PR |

## Risks

- Collapsing the branch that holds the roving stop would strand focus on a
  removed node. Resolve the next focus target before the row disappears.
- A parent that changes `expanded` can hide the focused node for the same
  reason. Use the same ancestor fallback rather than leaving `tabindex="0"` on
  a row that no longer exists.
- A nested list is the richer semantic shape, but a flat list with
  `aria-level`, `aria-setsize` and `aria-posinset` is a valid tree and keeps
  roving focus to one query. Choose the flat list.
- Space on a focused tree item scrolls the page by default. Prevent it only
  when the key is handled.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast` and `npm run build` pass.
- A browser pass confirms: arrow movement, Home and End, Right to expand and
  enter a child, Left to collapse and return to the parent, Enter and Space to
  select, click to select, glyph click to toggle, and one visible tab stop.
- `/components` prerenders the TreeView section at desktop and narrow width.
- No new dependency, token or colour pair.

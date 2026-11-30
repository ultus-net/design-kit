# L022 — Gate an ARIA reference on the render condition, not on a defined id

Date: 2026-11-30
Iteration: campaign 7, n=22 (`fix/aria-reference-integrity`)
Status: admitted

## Lesson

- L022 — when an ARIA IDREF attribute points at a conditionally rendered
  element, gate the attribute on the same condition as the element. A defined
  id string is not a rendered element, so `aria-controls={listId}` still dangles
  when the listbox is removed by `{#if listboxOpen}`. (evidence: campaign 7
  n=22; `Combobox.svelte` and `CommandPalette.svelte` advertised the listbox
  while closed or empty, and `Tabs.svelte` pointed every inactive tab at a panel
  that did not exist. Reverting the Combobox gate fails 2 of 10 tests, so the
  new assertions reach the defect.)

## What happened

Three components set an ARIA reference to an id that was not always rendered.
`Combobox` and `CommandPalette` kept `aria-expanded="true"` and a non-empty
`aria-controls` while their `{#if open && filtered.length > 0}` removed the
listbox. The id variable was always defined, so a reader could see the
expression and miss that the target was conditional. `Tabs` built
`fw-tab-<id>` and `fw-panel-<value>` without `$props.id()`, so two instances
collided, and only the active panel existed, so every inactive tab's
`aria-controls` dangled.

The fix derives one `listboxOpen` signal and uses it for both the attributes and
the `{#if}`. `Tabs` scopes ids with `$props.id()` and renders one panel per tab,
hidden when inactive. The active panel stays first so an existing held-out
selector still targets it.

## Applicability conditions

- Applies to any IDREF attribute that names a conditionally rendered element:
  `aria-controls`, `aria-activedescendant`, `aria-labelledby`,
  `aria-describedby`, and a label's `for`.
- The condition must be the same one that renders the target. A separate `open`
  flag is not enough if a second condition, such as an empty result list,
  removes the target.
- Check the closed, open and zero-result states separately. The closed state
  hides a `<dialog>` from the accessibility tree, so capture the control before
  closing if the assertion needs it.
- jsdom proves the referenced element exists in the DOM, not that assistive
  technology announces the widget better. Keep that limit in the record.

## Why it is admitted

The sabotage control is the external check: reverting the gate makes the two new
Combobox tests fail, so the assertion is load-bearing rather than incidental.
The reviewer's first round found that the Tabs test proved ids existed but not
that each tab mapped to its own panel; the test was strengthened to check every
tab in both instances and the re-review approved.

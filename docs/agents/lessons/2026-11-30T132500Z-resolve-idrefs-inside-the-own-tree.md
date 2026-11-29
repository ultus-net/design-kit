# L023 — Resolve an IDREF inside the component's own tree, not the document

Date: 2026-11-30
Iteration: campaign 7, n=23 (`instrument/aria-reference-gate`)
Status: admitted

## Lesson

- L023 — a gate that resolves an id must require the target inside the
  component's own subtree. A document-wide `getElementById` accepts a duplicate
  id from another rendered instance and reports success while the reference is
  still dangling. (evidence: campaign 7 n=23;
  `src/lib/components/aria-references.test.ts` now checks
  `root.contains(target)` as well as a live target, and reverting the
  `CommandPalette` gate fails with `aria-controls="gate-palette-closed-list"`
  where a document-wide lookup would have found the open palette's list.)

## What happened

The n=22 tests asserted one attribute in one state each. The n=23 gate states
the property instead: every `aria-controls`, `aria-activedescendant`,
`aria-labelledby` and `aria-describedby` token on a rendered element must name
an element that exists.

The first version resolved tokens with `document.getElementById` alone. Two
`CommandPalette` instances rendered in the same test share the document, so a
closed palette that still advertised `aria-controls="…-list"` would have
resolved to the open palette's listbox and passed. The renders happened to use
distinct id props, which hid the flaw. The review found it anyway, and the
helper now also requires `root.contains(target)`, so each container can only be
satisfied by its own tree.

## Applicability conditions

- Applies to any invariant test over a component that may be rendered more than
  once in the same document, and to any test that mounts several instances.
- Choose the resolution scope deliberately. Document-wide is right when ids are
  meant to be shared, as with a caller-supplied id. Subtree-scoped is right when
  the component scopes its own ids, which `$props.id()` does.
- A test that happens to avoid the flaw through convenient fixtures is still
  flawed. Prefer a fixture that would expose it: give two instances the same id
  prop if the component accepts one, and check that the gate still fails.

## Why it is admitted

Three sabotage runs, one per component, each fail only that component's gate
test, so the gate reaches each defect. The containment change is a strengthened
assertion, not a weakened one: it rejects a reference that resolves elsewhere in
the document.

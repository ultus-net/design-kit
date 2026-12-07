# L028 — When every scene rebuilds a primitive, the primitive is a public-API gap

Date: 2026-12-07
Iteration: campaign 9, n=28 (`feature/dashboard-primitives`)
Status: admitted

## Lesson

- L028 — when several example scenes hand-rebuild the same markup, the missing
  piece is a public export, not a new widget. Export the pattern that already
  works, delete the private copy, and prove the invariants the copy relied on.
  (evidence: five example scenes each rebuilt a header, action row, search field
  and filter chips; `src/routes/_PageHeader.svelte` was a 29-line private partial
  imported by twelve routes, so
  `grep -rn "_PageHeader" src/lib` printed nothing while
  `grep -rnE "(\.\.|\.)/_PageHeader" src/` found thirteen importers.)

## What happened

The operator asked for a suite that builds internal SaaS dashboards. The gap map
found no missing markup. The header, toolbar, search and chip patterns already
worked inside the examples; they were just not reachable from `$lib`. The
private header was the sharpest case: the kit rendered its own page header only
because the docs imported a route-local file.

n=28 moved `PageHeader` into `src/lib/components/`, added `Toolbar`,
`SearchField` and `TagInput`, migrated twelve imports, deleted the partial and
removed the gallery's private-import exception. Exports went 52 -> 56, the suite
428 -> 445, and all four gates stayed green.

## Applicability conditions

- Applies when the same chunk appears in three or more places, and one copy is
  already proven by the existing suite. Export the proven copy; do not design a
  new one.
- Export the smallest surface the scenes actually use. `PageHeader` gained only
  an `actions` snippet and a `level` prop; nothing else moved.
- Delete the private copy in the same change. A public export beside a private
  duplicate makes the next author guess which one is real.
- Prove each invariant the private copy relied on with a test that fails when the
  behaviour is removed. Sabotage is the check: all four components turned a
  sibling test red when their central line was removed.
- A public component is not a new design. When the props grow past what the
  scenes need, the design has slipped from export into invention.

## Why it is admitted

The acceptance was mechanical. `grep -rnE "(\.\.|\.)/_PageHeader" src/` exits 1,
the export count is asserted by `src/lib/count-claims.test.ts`, and each of the
four components failed its sibling test under a one-line sabotage. The reviewer
round confirmed the direction and returned only proof requests, all answered by
added tests or one-line clarity changes. No existing assertion was weakened.

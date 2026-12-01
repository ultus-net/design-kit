# L026 — Gate a restated count against the data source, not a second number

Date: 2026-12-01
Iteration: campaign 8, n=26 (`feat/contrast-pair-claim-gate`)
Status: admitted

## Lesson

- L026 — when a document restates a count that a script computes from data,
  move the data into a shared module and gate the restatement against that
  module. Never gate the prose against a second hardcoded number. (evidence:
  campaign 8 n=26; `npm test` 38 files / 208 tests, the three sabotage runs
  fail on the changed claim, and `npm run contrast` output is byte-identical
  before and after.)

## What happened

n=25 deleted a count that had no machine source. n=26 found a count that does:
`npm run contrast` multiplied a 31-entry pair list by three profiles and two
modes to print 186. Ten live sentences restated that product, the per-mode
factor and the 26/5 split by minimum, and none of them was read by a test.

The first design kept the list inline in the CLI and copied the number into the
test. That would have pinned the prose to a second hardcoded 186. Instead the
list and its construction moved to `scripts/contrast-pairs.mjs`, and both the
CLI and `src/lib/count-claims.test.ts` import it. A change to a pair or a
profile now fails the suite unless the prose moves with it.

## Applicability conditions

- Applies when the count is a product of data a command already reads, and the
  restatements live in prose, templates or route pages.
- When the count has no machine source, delete it instead of gating it (L025).
- Parse each claim shape separately: a total, a per-mode factor and a split
  have different denominators. Then assert how many claims of each shape were
  found, so the equality loop cannot pass vacuously.
- A test that imports a module outside `src/lib` can make `svelte-package`
  emit a declaration next to that module. Ignore that exact artifact; do not
  commit a generated declaration.

## Why it is admitted

Each parser is proven to reach its claim by sabotage: total `186 -> 185`,
per-mode `31 -> 30` and split `26 -> 25` each fail with the offending file and
value. The equality test also asserts `{ total: 7, perMode: 2, text: 1,
structural: 1 }`, so deleting a claim or breaking a parser fails twice. The CLI
keeps its 196-line output byte-for-byte, so the instrument changed without
changing the measurement.

# L029 — Count the audit matrix, not the cases you author

Date: 2026-12-07
Iteration: campaign 9, n=29 (`feature/auth-entry-scene`)
Status: admitted

## Lesson

- L029 — when a suite expands a list through `it.each`, a predicted test total
  that counts only the authored cases undercounts by the matrix width. Count
  rows times audits, or predict behaviours instead of a total. (evidence: n=29
  predicted 448 + 6 = 454; the run printed 457 because
  `src/routes/examples/examples.test.ts` runs three source audits over its
  `pages` list, so adding one page added three cases, not one.)

## What happened

The auth entry scene added one route and six behavioural tests. The
preregistration predicted the suite would reach 454. The gate printed 457.

The six authored tests were all present. The extra three came from the existing
source audit: `it.each(pages)` expands once per page for public imports, clock
and private selectors, and defined tokens. Adding `examples/sign-in/+page.svelte`
to `pages` therefore added three cases with no new test written.

The behaviour coverage was right; the predictor was wrong. Both the design doc
and the ledger now say the suite grows by nine, and the six scene tests stay the
selection score.

## Applicability conditions

- Applies when a prediction is phrased as a suite total and the suite contains a
  per-item list, such as `it.each(pages)` or `it.each(scenes)`.
- Count the list width before predicting: one new row costs rows times audits,
  not one.
- Prefer a behavioural acceptance list over a raw total when the suite has
  matrices. A total is still fine as a restatement after the run, as long as it
  is recorded as observed rather than predicted.
- A count that a command prints is a copy of that command. Predict the invariant
  (the six behaviours), then let the gate report the total.

## Why it is admitted

The miss was observed by the gate, not inferred: 457 passed after the edit. The
record states the prediction, the actual and the mechanism, and does not rewrite
the preregistration. The selection set and the accept rule now separate authored
cases from matrix expansion, so the next page addition cannot silently inflate a
prediction again.

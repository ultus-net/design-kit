# L027 — Delete only the copies no gate already pins

Date: 2026-12-01
Iteration: campaign 8, n=27 (`docs/delete-derived-structure-counts`)
Status: admitted

## Lesson

- L027 — before deleting a restated count, ask who fails when it drifts. If a
  test already derives it, leave it; only an ungated copy is a drift surface.
  (evidence: campaign 8 n=27; the absence grep for the fifteen structure
  numerals exits 1, `npm test` stays 38 files / 208 tests, and the gated
  `twenty-nine Svelte 5 components` and `186 pairs` claims stay green.)

## What happened

n=25 deleted suite counts that no test read. n=26 gated contrast counts against
the pair list. n=27 deleted fifteen profile, mode and preset numerals that
`tokens.json` owns and no test read. During review, `twenty-nine Svelte 5
components` was twice reported as an in-scope numeral. It is not: the
preregistration's non-goal keeps it, and `src/lib/count-claims.test.ts` fails if
it disagrees with `src/lib/index.ts`. Deleting it would have removed coverage,
not risk.

The distinction is not "is this number in prose". It is "what fails when the
number goes stale". A count a test derives is checked; a count no test reads is
a copy. The gated component and pair counts stay, the ungated structure counts
go.

## Applicability conditions

- Applies when a batch removes restated counts from docs or templates.
- Classify each count before editing: gated (a test fails on drift), ungated
  with a machine source (delete it, or add a gate), ungated without a source
  (delete it, L025).
- A count of a fixed prose fact, such as `three axes` or `two attributes`, is
  not a data claim; leave it unless a command derives it.
- Expect a reviewer to challenge a gated count as an incomplete deletion.
  Answer with the test that pins it and the preregistered non-goal, not by
  deleting it.

## Why it is admitted

The absence grep is mechanical and exits 1. The suite is unchanged, so the
deletion cannot have weakened a test. The two gated counts remain in place and
still pass, which is the boundary the lesson draws. Both reviewer P1s were
withdrawn after the exact grep and the preregistration were cited.

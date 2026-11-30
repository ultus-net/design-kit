# L024 — Date a measurement, or it reads as current forever

Date: 2026-11-30
Iteration: campaign 7, n=24 (`docs/refresh-campaign-anchors`)
Status: admitted

## Lesson

- L024 — a numeric claim in a process document needs the date of its
  measurement and the tree it was measured on. Without both it reads as current
  indefinitely, and a reader reconstructs a ruler that no longer exists.
  (evidence: campaign 7 n=24; the playbook's frozen-ruler bullet carried `14
  test files, 74 tests` against HEAD `bfcdf42` while the campaign entry point
  `1373d33` carried 37 files and 196 tests. The bullet had no measurement date,
  so nothing in it announced its age.)

## What happened

The bullet was written in commit `29a8879` (the scaffold) and no later commit
touched it, so every iteration from n=1 to n=23 read the same `bfcdf42` figures
as its baseline. `git log -S 'bfcdf42' -- docs/agents/rsi-loop-playbook.md`
returns that one commit. Each iteration took the numbers and moved on, because a
bullet with no date has no way to look wrong. The read-only docs audit found it,
and this iteration replaced it with two dated baselines: the campaign entry
point and the campaign end.

The older figures stayed in the bullet, labelled as history. Deleting them would
have lost how the ruler moved, and keeping them unlabelled would have preserved
the defect.

## Applicability conditions

- Applies to any document that states a count a command can produce: test
  totals, file counts, export counts, contrast pairs.
- Record the date and the tree. A count without a tree cannot be reproduced,
  because the same count can hold at two different commits.
- Label superseded numbers as history rather than deleting them, when the
  movement itself is evidence, as it is for a ruler.
- A prose fix does not stop the next drift. Only a gate does. When the drift
  matters, follow the docs change with an instrument change that reads the
  document and compares it with the suite.

## Why it is admitted

Every number in the revised bullet was produced by a command in the recorded
iteration, and the reviewer checked each against the tree. The audit that
proposed the fix also got two facts wrong (a proposed "37 files, 74 tests"
correction, and a search for an `anchors.json` that does not exist), which is
why the numbers were re-measured rather than copied from the finding.

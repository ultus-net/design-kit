# L025 — A count in prose is a copy; delete the copy or gate it

Date: 2026-12-02
Iteration: campaign 8, n=25 (`docs/single-source-anchors`)
Status: admitted

## Lesson

- L025 — when a document states a number a command already prints, the document
  holds a second source. Delete the number and point at the source, or gate the
  number. Correcting the number only resets the clock. (evidence: campaign 7
  n=24 corrected the playbook's suite totals and campaign 8 n=25 removed them;
  after removal,
  `grep -nE "[0-9]+ (colour )?pairs|[0-9]+ of [0-9]+|[0-9]+ tests|[0-9]+ (test )?files" docs/agents/rsi-loop-playbook.md`
  exits 1.)

## What happened

The playbook restated three counts: the suite's file and test totals, the
contrast-pair total, and the exported-component total. Each was printed by a
command and recorded in the ledger. n=24 made the figures correct, which fixed
the symptom. n=25 removed them, which removed the surface.

The metric count had a plausible defence, that `tested-exports.test.ts` pins the
set. That defence is half true: the test pins an empty allowlist, so a new export
that ships with its test passes while a prose total goes stale. A gate over prose
would pin a format instead of an invariant.

## Applicability conditions

- Applies when the number is printed verbatim by a command the reader can run,
  and when another artifact already records it with provenance.
- Keep the anchor that cannot drift. A commit hash is verified by `git`, so it
  stays; a count is verified by running the gate, so it goes.
- When the number has no other home, gate it instead of deleting it: a test that
  recomputes it from the source of truth, not a regex over the sentence.
- State the rule in the paragraph where the drift happened. The next editor
  reads that bullet, not this lesson.

## Why it is admitted

The absence check is mechanical and exits non-zero on a match, and the reviewer
confirmed the ledger blocks the bullet now points at still carry dated counts
(n=21 close-out, campaign 7 close-out, n=22 result). The scope widened from the
preregistered two bullets to three, and the ledger records the widening with the
reason rather than rewriting the prediction.

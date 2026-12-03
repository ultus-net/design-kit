# Design: examples track, 0.15.0 Operations

Date: 2026-12-04
Status: approved
Batch: first of the examples track, docs-only pages, one PR per batch

## Context

0.14.0 closed the showcase set at 47 components. The next gap is not a
component but a composition: the kit shows every piece in isolation and never
shows a full page built from them. This track adds illustrative pages under
`src/routes/examples/`.

The planner proposed templates. This design chooses **examples**: scenes that
demonstrate composition, not maintained scaffolding. "Template" promises a
support contract and a copy-paste surface the kit does not offer.

## Decisions

| Question | Decision |
| --- | --- |
| Term | examples, never templates |
| Placement | docs routes under `src/routes/examples/`, not package exports |
| Full-bleed scenes | the root layout skips the docs rail on `/examples/<scene>` |
| Layout reset attempts | none; `+layout@.svelte` still inherits the root layout |
| First batch | gallery plus the Operations page in 0.15.0 |
| Second batch | Intake and Settings in 0.16.0 |
| Charts | deferred; `Stat`, `Meter` and `Progress` carry the dashboard |
| Package exports | none; examples never enter `src/lib/index.ts` |
| Component count | unchanged at 47 |

`+layout@.svelte` resets to the root layout rather than removing it, so it
cannot drop the docs chrome. The root layout owns a single conditional instead:
scene paths render their children bare, and `/examples` keeps the docs rail.

## Scope of 0.15.0

- `src/routes/examples/+page.svelte`: the gallery. One card links to the
  Operations page.
- `src/routes/examples/operations/+page.svelte`: a production dashboard built
  from public components only.
- `src/routes/examples/+layout.svelte`: a fixed "All examples" link on scene
  pages, hidden on the gallery.
- `src/routes/+layout.svelte`: skip the docs rail on scene paths.
- Nav entry for `/examples`, CHANGELOG 0.15.0, version 0.15.0, roadmap.

The Operations page uses `AppShell`, `Breadcrumbs`, `SegmentedControl`, `Stat`,
`Card`, `Table`, `Badge`, `Meter`, `Progress`, `Timeline`, `Pagination` and
`Button`. `DataGrid` stays in the component docs because the queue needs status
badges, which a text-only grid cell cannot render.

## Page contract

- Every page imports from `$lib/components/*.svelte` only. No private route
  files, no model internals, no `_demos/`.
- Page CSS uses `var(--fw-*)` tokens only. No primitive `--fw-colour-*`, no
  `:global(.fw-*)`, no new token.
- Sample data is fixed and inline. No `Date`, `Date.now`, randomness or fetch,
  so prerender and hydration agree.
- No page makes a component-count claim, which keeps
  `src/lib/count-claims.test.ts` untouched.
- The gallery says "examples, not exported" once, so the pages do not read as
  product promises.
- The page is a scene, not a second shell: `AppShell` is the only chrome.
- The failure contract is local UI state only. A range segment or page change
  updates local state and sends nothing.

## Anti-rot

The cheapest enforceable gates, in order:

1. `npm run build` prerenders every example; a broken page fails the build.
2. `src/routes/examples/examples.test.ts` renders the gallery and the
   Operations page in jsdom and asserts the heading, `main` landmark, table,
   meter and progressbar.
3. The same file audits each page's direct imports: import specifiers must be
   `svelte`, `$app/*`, `$lib/components/*.svelte` or `$lib/tokens/*`; every
   imported component must exist and appear in `src/lib/index.ts`; the source
   must not contain `:global(`, `new Date(` or `Date.now(`. Transitive imports
   inside a public component are out of scope; the library tests cover those.
4. A browser pass at 1440 and 420 for layout, overflow and focus order. Human
   step, not a gate.

A component prop change updates every example that imports it in the same PR.
The import audit turns a rename into a failed test rather than a stale page.

## Non-goals

- No charts, sparklines or canvas. No new component for this track.
- No data fetching, auth, real routing, persistence or API mocks.
- No template package, CLI, npm export or copy-paste generator.
- No dark-mode-only or profile-specific layouts. Scenes follow the stored
  profile and mode like the docs do.
- No count changes and no new design token.

## Phasing

| Step | Scope | Acceptance |
| --- | --- | --- |
| 1 | This design doc and the roadmap entry | Doc names the term, placement, conditional and non-goals |
| 2 | Root conditional, examples layout, gallery | `npm run build` emits `build/examples.html`; gallery renders |
| 3 | Operations page and render/import tests | `npm test`, `npm run check`, `npm run build` pass |
| 4 | CHANGELOG 0.15.0, version, README row, PR | `npm run contrast` still 186 pairs |
| 5 | Intake and Settings pages, 0.16.0 | Same gates plus a browser pass per page |

## Risks

- A conditional in the root layout affects every route. Keep the predicate to
  `/examples/<scene>` and check the docs routes in the browser pass.
- The fixed "All examples" link can overlap scene content at 420px. Place it
  bottom-left and verify it does not cover the last row.
- Examples drift after a component rename. The import audit fails the test
  when an imported component leaves `src/lib/index.ts`.
- A scene that reads the clock causes a hydration mismatch. The audit rejects
  `Date` usage in page sources.
- The gallery reads as shipped product. The lede states it is illustrative and
  not exported.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast` and `npm run build` pass.
- `npm run build` emits `build/examples.html` and
  `build/examples/operations.html`.
- The gallery renders one card that links to Operations.
- A browser pass confirms the Operations page at 1440 and 420: no page
  overflow, the docs rail is absent, the back link is visible, the segmented
  control and pagination update local state, and focus order is sane.
- No new dependency, token or colour pair. The component count stays 47.

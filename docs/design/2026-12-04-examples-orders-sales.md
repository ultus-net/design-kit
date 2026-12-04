# Design: examples track, 0.18.0 Orders and Sales

Date: 2026-12-04
Status: approved
Batch: third of the examples track, docs-only pages, one PR and one version

## Context

0.17.0 shipped the Intake and Settings scenes. The examples track now adds the
two dashboard scenes the operator asked for: an orders console in the shape of
the supplied reference, and a sales stats dashboard.

The reference shows a hero row of large stat cards, a secondary row of smaller
stat tiles, a runs table with status badges, and a run detail with a summary, a
pipeline and an events accordion. The Sales scene keeps the same stat-card and
table shape, widened to sales metrics.

The kit stays zero runtime dependency beyond Svelte, MIT licensed, with no
client name or data and no new design token. The component count stays 52.

## Decisions

| Question | Decision |
| --- | --- |
| Term | examples, never templates |
| Placement | `src/routes/examples/orders/` and `src/routes/examples/sales/` |
| Package exports | none; examples never enter `src/lib/index.ts` |
| Component count | unchanged at 52 |
| Orders navigation | `Tabs`: Dashboard and Run detail |
| Orders dashboard state | local report window and a local cancelled filter |
| Orders run detail | summary, output, evidence, pipeline and events |
| Sales period | `SegmentedControl`: Today, Week, Month |
| Sales data | fixed metrics, top products, channels and recent sales |
| Charts | deferred; `Stat`, `Meter` and `Progress` carry the shape |
| Scene chrome | no shell nav; the Tabs or the period control own navigation, and `Breadcrumbs` links back |
| Page padding | `AppShell` owns one uniform padding on every side; scenes add none |
| Switch geometry | pill track and round thumb from geometry tokens, never `--fw-radius-full` |

## Page contract

Every example keeps the 0.15.0 contract:

- Imports come only from `svelte`, `$app/*`, `$lib/components/*.svelte` or
  `$lib/tokens/*`. No private route files, models or `_demos/`.
- Page CSS uses defined `var(--fw-*)` tokens only, with no `:global(` and no
  primitive colour tokens.
- Data is fixed and inline. No `Date`, `Date.now`, randomness or fetch, so
  prerender and hydration agree.
- `AppShell` is the only page chrome. Each scene has one `main` landmark.
- `AppShell` supplies uniform page padding on every side. A scene does not add
  its own page padding.
- The failure contract is local UI state only. A tab, window, filter or
  accordion changes state in the browser and sends nothing.
- No page makes a component-count claim.
- Page grids use `minmax(0, 1fr)` tracks so a table or a long label cannot force
  horizontal overflow.

## Orders

Route: `/examples/orders`.

### Structure

- `AppShell` brand: "Design Kit / Orders". Action: a secondary `Button`
  "Review runs" to `#runs`. No shell nav; `Tabs` owns section navigation.
- Breadcrumbs: Examples / Orders.
- Header: title, lede and a status `Badge` that reads "Attention" when a run
  needs review, otherwise "All posted".
- `Tabs` with two tabs: Dashboard and Run detail.
- Dashboard header carries a `SegmentedControl` for Today, Week and Month. The
  stats and the table note follow the selected window.

### Dashboard

- Hero `Stat` row: Orders posted, Orders failed, Lines auto-matched. The
  auto-matched tile carries a percentage and a `success` tone.
- Secondary `Stat` row: Customer emails, Processed, Filtered out, Rejected, Over
  credit limit, Orders protected.
- Runs `Card`: a `Switch` named "Show cancelled" filters the table. The table is
  captioned "Today's runs" and shows Time, Sender, Subject, Result and Comments.
  Result is a `Badge` reading Posted, Review, Rejected or Cancelled.
- One run is rejected with a long comment, so the comments column wraps under
  pressure; the `Table` scroll container handles the narrow viewport.

### Run detail

- A secondary `Button` "Back to dashboard" selects the Dashboard tab.
- Summary `Card`: a `DescriptionList` for Created, Updated, PO, Lines, Sales
  order, Ticket, Customer, Sender and Subject.
- Output `Card`: a `DescriptionList` for Result, Posted lines, Failed lines and
  Cancelled lines.
- Evidence `Card`: an `EmptyState` stating no allocation evidence is recorded
  yet.
- Pipeline `Card`: a `Stepper` from Ingest to Complete with the run complete.
  The card action is a warning `Badge` reading "4 lines need review", because
  the `Stepper` models progress, not warnings.
- Events `Card`: an `Accordion` with Email ingested, Product match and Posted.
  The first is open by default. Each panel uses a `DescriptionList`, and the
  Product match panel also shows a `Table` with Item, Input, Matched, Status and
  Qty. Status is a `Badge` reading Matched or Needs review.

### Interactions

- Dashboard and Run detail switch through `Tabs`.
- Clicking a run row opens the Run detail with that run's data, including its
  pipeline stage. Every run row carries a real stretched anchor.
- The report window segment changes every dashboard figure and the table note.
- "Show cancelled" adds or removes the cancelled run.
- "Back to dashboard" returns to the first tab.
- The events accordion opens one panel at a time.

## Sales

Route: `/examples/sales`.

### Structure

- `AppShell` brand: "Design Kit / Sales". Action: a secondary `Button` "Top
  products" to `#top-products`.
- Breadcrumbs: Examples / Sales.
- Header: title, lede, a `SegmentedControl` for Today, Week and Month, and a
  note naming the window.
- Hero `Stat` row: Revenue, Orders, Conversion.
- Secondary `Stat` row: Average order, Units sold, New customers, Repeat
  customers, Refunds, Discounts.
- Targets `Card`: two labelled `Progress` bars, revenue against target and units
  against target, each with a text line stating the current and target values.
- Top products `Card`: a `Table` with Product, Category (`Badge`), Units and
  Revenue. Figures follow the selected window.
- Channels `Card`: three `Meter` rows for Direct, Marketplace and Retail, each
  with a value text share.
- Recent sales `Card`: a `Timeline` of the latest sales and refunds.

### Interactions

- The period segment changes every figure, the top-products rows, the channel
  shares and the recent-sales items.
- No write path. Every control is local to the page.

## Chrome and control polish

- `AppShell` pads the main landmark uniformly: `--fw-space-6` at desktop and
  `--fw-space-4` below 768. The bar uses the same inline padding so the chrome
  and the content align.
- `Switch` draws a pill track and a round thumb from geometry tokens, so the
  sharp preset still reads as a toggle. The checked thumb travels the track
  width minus its padding and thumb width.
- The Intake discrepancy alert pluralises its title, so one unmatched line
  reads "1 line needs review".

## Shared conventions

- One page per route, one `/examples` gallery card per page.
- `examples.test.ts` renders each page and audits its direct imports.
- Page CSS class names stay local to the page: `orders-` and `sales-`.
- No new dependency, token, colour pair or package export.

## Non-goals

- No charts, sparklines, canvas or SVG plots.
- No persistence, session, auth, upload, fetch or API mock.
- No new component, package export or copy-paste generator.
- No client name, client record or production config.
- No routing beyond tabs, segments and anchors inside a scene.

## Phasing

| Step | Scope | Acceptance |
| --- | --- | --- |
| 1 | This design doc and the roadmap entry | Doc names both scenes and the count stays 52 |
| 2 | Orders dashboard | Window, stats, cancelled filter and runs table behave locally |
| 3 | Orders run detail | Tabs, back button, pipeline and accordion behave locally |
| 4 | Sales | Period, stats, targets, top products, channels and timeline behave locally |
| 5 | Gallery, examples tests, CHANGELOG 0.18.0, version, roadmap | `npm test` passes with both pages audited |
| 6 | Gates, browser pass, review, one PR | 186 pairs, 0 errors, 0 console errors |

## Risks

- A `Tabs` panel is removed on switch, so tests must assert the new panel text.
- The runs table has long sender and subject values. The `Table` scroll container
  must absorb them at 420, and the page grid must not grow.
- The stat grids must use `minmax(0, 1fr)` tracks, the overflow fix learned in
  Settings.
- `Accordion` renders closed panel content in the DOM. Tests should assert the
  summary and the open state, not hidden text by role.
- The `Stepper` has no warning status. Show warnings as a card-action `Badge`
  instead of misusing the step states.
- Period data must be a fixed record keyed by window, never computed from a
  clock.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast` and `npm run build` pass.
- `npm run build` emits `build/examples/orders.html` and
  `build/examples/sales.html`.
- The gallery renders five cards, one per scene.
- A browser pass at 1440 and 420 confirms: no page overflow, the Orders tabs
  switch, the report window changes stats, Show cancelled filters a row, Back to
  dashboard returns, the accordion opens, the Sales period changes figures, and
  no control sends a request; zero console errors.
- The export count stays 52. No new dependency, token or colour pair.

# Design: examples track, 0.17.0 Intake and Settings

Date: 2026-12-04
Status: approved
Batch: second of the examples track, docs-only pages, one PR and one version

## Context

0.15.0 shipped the gallery and the Operations scene. 0.16.0 added the flow and
utility primitives: `Spinner`, `Link`, `VisuallyHidden`, `Stepper` and
`AlertDialog`, and fixed the `Stat` corner preset and the Operations column
heights.

The examples track now needs the two scenes the roadmap named: a receiving flow
that exercises the form and flow primitives, and a settings page that exercises
tabs, switches, radios and a destructive confirmation. These pages show the
0.16.0 primitives in composition, not in isolation.

The kit stays zero runtime dependency beyond Svelte, MIT licensed, with no
client data and no new design token. The component count stays 52.

## Decisions

| Question | Decision |
| --- | --- |
| Term | examples, never templates |
| Placement | `src/routes/examples/intake/` and `src/routes/examples/settings/` |
| Package exports | none; examples never enter `src/lib/index.ts` |
| Component count | unchanged at 52 |
| Intake flow state | local to the page, seeded with fixed sample lines |
| Intake posting | `AlertDialog` confirmation, then local posted state |
| Settings navigation | `Tabs`, one panel at a time |
| Settings save | local toast, no persistence and no request |
| Destructive action | `AlertDialog` with the danger variant |
| Corner preset fix | carried by 0.16.0; both scenes inherit it |
| Scene chrome | the 0.15.0 fixed "All examples" link is removed; each scene's `Breadcrumbs` already links to the gallery |

## Page contract

Every example keeps the 0.15.0 contract:

- Imports come only from `svelte`, `$app/*`, `$lib/components/*.svelte` or
  `$lib/tokens/*`. No private route files, models or `_demos/`.
- Page CSS uses defined `var(--fw-*)` tokens only, with no `:global(` and no
  primitive colour tokens.
- Data is fixed and inline. No `Date`, `Date.now`, randomness or fetch, so
  prerender and hydration agree.
- `AppShell` is the only page chrome. Each scene has one `main` landmark.
- The failure contract is local UI state only. A count, tab, save or confirmation
  changes state in the browser and sends nothing.
- No page makes a component-count claim.

## Intake

Route: `/examples/intake`.

### Structure

- `AppShell` brand: "Design Kit / Intake". Nav anchors: Shipment, Lines, Checks.
  Action: secondary `Button` to the lines section.
- Breadcrumbs: Examples / Intake.
- Header: title, lede and a status `Badge` that reads Draft, Needs review or
  Posted.
- `Stepper` with four steps: Booked, Arrived, Counting and Posted. The current
  step is Counting until the dialog confirms, then Posted.
- Two-column grid: shipments and lines on the left, checks and the post action
  on the right. The columns stack at 900px.

### Shipment card

- `Input` for the supplier and the PO reference.
- `Select` for the dock, with three fixed options.
- `DatePicker` for the expected date, seeded with a fixed ISO date.
- `FileInput` for the delivery note, accepting images and PDFs. The scene does
  not upload; the component only names the chosen files.

### Lines card

- Four fixed lines, each with a reference, an item, an ordered quantity and a
  counted quantity.
- One line starts short so the discrepancy alert has a real input.
- Each line renders a `NumberInput` labelled with the item name and a
  `DescriptionList`-style meta row for the reference and ordered quantity.
- A `Badge` beside each line reads Matched, Short or Over from the variance.

### Checks card

- Three `Stat` tiles: lines counted, lines matched and units short.
- An `Alert` in warning when any line differs, success when every line matches,
  and success again once posted.
- The card uses `Card fill` inside a stretched side column, so it takes the
  left column height and its bottom edge lines up with the Lines to count card.
- The stat tiles, alert and action share one even gap and the same horizontal
  insets. `justify-content: space-between` spreads the spare height across the
  four gaps instead of collecting it in one void.
- `Button` "Post intake" spans the card body and opens an `AlertDialog` named
  "Post this intake?". Confirm sets the posted flag, moves the stepper to Posted
  and shows the success alert. Cancel changes nothing. A posted intake cannot be
  posted twice.

## Settings

Route: `/examples/settings`.

### Structure

- `AppShell` brand: "Design Kit / Settings". The shell carries no nav; `Tabs`
  owns section navigation, so a section is never linked twice.
- Breadcrumbs: Examples / Settings.
- Header: title, lede and a `Badge` that reads Saved or Unsaved from the local
  dirty flag.
- `Tabs` with three tabs: General, Notifications, Access.
- A save bar below the panels with a secondary Reset and a primary Save.

### General panel

- Workspace `Card`: `Input` name, `Input` support email, `Select` region, and a
  `Switch` for a public profile.
- Defaults `Card`: `RadioGroup` for table density, `Select` for the home page,
  and a `Switch` for mandatory two-factor authentication.

### Notifications panel

- Email `Card`: `Switch` for the daily digest, `Select` for digest frequency,
  and an `Input` for the recipient.
- Incidents `Card`: `Switch` for incident alerts and a `RadioGroup` for the
  severity threshold.

### Access panel

- Members `Card`: a `Table` of three fixed members with role `Badge` values and
  a secondary `Button` to invite. The invite button adds a local pending row.
- Danger `Card`: an `Alert` explaining the consequence and a danger `Button`
  that opens an `AlertDialog` named "Delete this workspace?".
- Confirm sets a local deleted flag, shows a danger `Alert` and adds a danger
  toast. Cancel changes nothing.

### Save and reset

- Save adds a success `Toast` titled "Settings saved" and clears the dirty flag.
  It sends no request.
- Reset restores every field to its seed value and clears the toast.
- `Toast` is dismissible through `onDismiss`.

## Shared conventions

- One page per route, one `/examples` gallery card per page.
- `examples.test.ts` renders each page and audits its direct imports.
- Page CSS class names stay local to the page: `intake-` and `settings-`.
- No new dependency, token, colour pair or package export.

## Non-goals

- No persistence, session, auth, upload, fetch or API mock.
- No new component, chart or canvas.
- No template package, CLI or copy-paste generator.
- No profile-specific or dark-mode-only layout.
- No routing inside a scene beyond the shell anchors and tabs.

## Phasing

| Step | Scope | Acceptance |
| --- | --- | --- |
| 1 | This design doc and the roadmap entry | Doc names both scenes and the count stays 52 |
| 2 | Intake page | Count state, discrepancy alert and post dialog behave locally |
| 3 | Settings page | Tabs, save toast, reset and delete dialog behave locally |
| 4 | Gallery, examples tests, CHANGELOG 0.17.0, version, roadmap | `npm test` passes with both pages audited |
| 5 | Gates, browser pass, review, one PR | 186 pairs, 0 errors, 0 console errors |

## Risks

- `NumberInput` renders a visible label. Use the item name as its label so the
  label is meaningful, and keep the reference in the meta row.
- `AlertDialog` needs `showModal` and `close` in jsdom. Define them in
  `examples.test.ts`, as the component test does.
- Dialogs in the two scenes need distinct ids and independent open flags.
- The save toast must not shift the layout. Place it in a fixed stack.
- A `Tabs` panel is removed on switch, so tests must assert the new panel text.
- A dirty flag computed from many fields can drift. Reset writes the whole seed
  object back, and the seed is declared once.

## Acceptance

- `npm test`, `npm run check`, `npm run contrast` and `npm run build` pass.
- `npm run build` emits `build/examples/intake.html` and
  `build/examples/settings.html`.
- The gallery renders three cards, one per scene.
- A browser pass at 1440 and 420 confirms: no page overflow, the Intake count
  updates the discrepancy alert, posting confirms and locks the action, the
  Settings tabs switch panels, Save shows the toast, Reset restores the seed,
  and the delete dialog confirms; zero console errors.
- The export count stays 52. No new dependency, token or colour pair.

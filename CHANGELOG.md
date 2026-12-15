# Changelog

All notable changes to this package. The format follows Keep a Changelog, and versions follow Semantic Versioning.

## [Unreleased]

### Added

- `RichTextEditor` and `parseMarkdown`/`renderMarkdown`, a dependency-free Markdown editor over a native textarea. A labelled toolbar toggles bold, italic, link, list, quote and code on the selection, Ctrl/Cmd+B, I and K run the same commands, paste accepts only `text/plain`, and a preview renders a strict allowlist with every text node and attribute escaped. `maxLength` counts characters and announces the limit, and the native undo stack is untouched.
- `AppShell` gains an optional `sidebar` snippet, rendered as a labelled `<nav>` before the main landmark, with `sidebarLabel` for its accessible name. A shell without a sidebar keeps the current layout, the sidebar stacks above the content below the shell breakpoint, the frame stays fluid so a narrow viewport does not overflow, and the Operations scene now runs in the sidebar shell with account actions.
- `DataGrid` gains optional paging: bindable `page` and `pageSize`, a client-side slice of the sorted rows, a `Pagination` control below the grid and an `onPageChange` callback. A sort change returns to page 1, PageDown and PageUp move a page, an out-of-range page clamps to the last page before render, and the focus model follows the new page. A grid without `pageSize` renders every row as before.
- `data-view`, a framework-free contract for CRM list state: typed list queries and pages, query-string round-tripping that encodes filter values, clamped paging, versioned saved views, a stable idempotency key and an optimistic store with rollback.
- `UserMenu`, an account entry point that composes `Avatar` and `Menu`. The trigger shows the avatar and the name with `aria-haspopup="menu"` and `aria-expanded`, the popup header carries the name and email, and the items and their selection callback come from props. Enter or Space opens, arrows move, Escape closes with focus back on the trigger, and a click outside closes.
- `MoneyInput` and `formatMoney`/`parseMoney`, a currency amount field over ISO 4217 minor units. Fraction digits come from `Intl.NumberFormat`, invalid and negative input throws a typed `MoneyError`, and format then parse round-trips without float drift.
- `Toolbar`, a labelled `role="toolbar"` with one roving tab stop across the buttons, links and selects it contains. Arrow keys move with wrap, Home and End jump, a disabled action is skipped, and a nested input keeps its arrow keys.
- `PageHeader`, the public form of the private route partial: eyebrow, title, lede and an optional actions snippet, with a `level` prop for an embedded heading.
- `SearchField`, a labelled native search input with a bindable value, an optional hint, a clear control that appears only when there is a query, and an `onsearch` callback on Enter.
- `TagInput`, a labelled chip field over a bindable string array. Enter or a comma adds a trimmed value, duplicates are ignored, Backspace removes the last chip, and each chip has a dismiss control.
- A company-email sign-in scene at `/examples/sign-in`, the entry every internal flow sits behind. An email gate rejects a personal domain, a valid company address moves to a sent state that names it, and secondary actions cover SSO and returning to the form.
- `Sparkline`, an accessible `role="img"` polyline over a numeric series. It normalises to its viewBox, draws a flat midline for a single value or an empty series, drops non-finite values, and carries four tone variants.
- `BarChart`, a labelled bar list over labelled values. Widths scale to the largest value or an explicit `max`, a zero ceiling renders zero width instead of `NaN`, and an optional formatter replaces the printed value.
- A `huntsman` palette profile, with light and dark modes. Hunter Forest and Hunterston Navy carry the surfaces, Crisp Thistle is the paper, Peat Charcoal is the dark anchor, Horn Crimson is the signal and Royal Huntsman Gold is the secondary accent. The contrast gate measures 248 pairs across four profiles and exits non-zero on a miss.
- `Card` gains a `fill` option. It lays the card out as a flex column and lets the body grow, so a card can share a row height with its tallest neighbour.
- Guiding principles at `/principles`, with the source record in `docs/design/guiding-principles.md`. The rules bind the docs pages and every example scene to equal insets by default, one vertical rhythm per page, centred content blocks, end-aligned sibling cards, overlays centred on the named anchor, named and compensated asymmetries, and one type scale per page role.
- A kit type scale, recorded as principle 7: every kit page uses `PageHeader`, section headings use display-3 and display-4, narrative and card copy use body-s, supporting data uses body-xs, and inline code keeps the 0.875em mono ratio. A test asserts the shared header and heading scale across the kit pages.
- `DateRangePicker`, a two-date range over `Calendar` in a `Popover`. The first pick sets the start, the second sets the end and closes the calendar, and an earlier second pick reorders the pair. The endpoints are selected, the days between are tinted, `min` and `max` bound the whole range, and Clear returns to the empty state. `Calendar` gains optional `rangeStart` and `rangeEnd` props, so existing single-date use is unchanged.
- `SplitPane`, a three-pane mailbox layout with labelled sidebar, list and detail regions that scroll independently. Above the breakpoint all three render; below it the list comes first, a row opens the detail with a back control, and focus moves into the detail and back to the list.
- A typed ticket adapter contract and deterministic mock for the example ticket scene. The mock filters tickets, merges partial updates, appends replies and internal notes, throws typed `TicketAdapterError`s, and needs no network or credentials.
- A typed mailbox adapter contract and deterministic mock for the example mailbox scene. The mock keeps per-instance fixtures, derives folder counts, marks threads read, moves threads between folders, appends sent messages, searches subject, body and participants case-insensitively, throws typed `MailboxAdapterError`s, and needs no network or credentials.

### Changed

- The private `src/routes/_PageHeader.svelte` partial is deleted. Every route and the examples gallery import the public `PageHeader`, and the examples source audit no longer carries a private-import exception.

### Fixed

- Every example scene header shares the same `margin-block-end` and `max-width`, so the header-to-content gap is identical across Operations, Intake, Settings, Orders and Sales.
- Every kit page shares one frame. The navigation rail stays anchored to the left edge, the content column caps at `--fw-breakpoint-design` and centres in the remaining width, and the page header and top-level blocks fill that column. Prose caps at 78ch from the same start edge. Scene pages render without the inner cap, so the `AppShell` top banner spans the viewport.
- The header-to-content gap and the top-level block gap are one value, `--docs-page-gap` (32px). The home hero, card grid and notes, and the Profiles switcher repeat the same gap, so no page drifts from the rhythm.
- Navigation items share one box. The active item uses an inset box-shadow instead of a left border, so selecting a page does not shift its label.
- The active profile and corner blocks keep the content start edge. The switcher is the single active indicator, and no block indents its heading, table or samples.
- The examples gallery uses `PageHeader` and a full-width card grid. The gallery no longer owns a centred 60ch header or 48rem frame.
- The kit pages now share one type scale. The home card copy and What ships list were body-xs and are now body-s. The examples gallery uses `PageHeader` instead of a display-2 custom header. `h3` no longer falls back to 18.72px on Typography and Cheatsheet. Asset cards and the spacing scale use body-xs.
- `Alert` compensates its 3px status accent with 2px less start padding, so both border-to-content insets measure 17px. `DatePicker` anchors its calendar to the field row, and a non-dismissible `Tag` uses equal inline insets.
- The Intake Checks card fills the left column height, so its bottom edge lines up with the Lines to count card. The stat tiles, alert and action now share one even gap instead of collecting the spare height in one void.
- The `sharp` corner preset keeps `--fw-radius-full` circular. Spinners, the button loading ring, radio dots, skeleton circles and step markers stay round instead of rendering as squares. The token gate now rejects a full step that is not `9999px`, and `Switch` reads the token instead of a literal.

## [0.18.0] - 2026-12-04

### Added

- Orders example at `/examples/orders`: `Tabs` separate a dashboard of `Stat` figures and a `Switch`-filtered runs `Table` from a run detail with `DescriptionList`, `EmptyState`, `Stepper` and an events `Accordion`.
- Sales example at `/examples/sales`: a period `SegmentedControl` drives revenue and conversion `Stat` figures, target `Progress` bars, a top-products `Table`, channel `Meter` shares and a recent-sales `Timeline`.
- The examples gallery lists all five scenes: Operations, Intake, Settings, Orders and Sales.

### Changed

- `AppShell` now owns uniform page padding on every side, so scenes and docs pages align with the shell bar without their own bottom padding.
- `Switch` uses pill geometry and a round thumb independent of the active corner preset, and the checked thumb now reaches the track edge.
- `Button` gains a `block` option. The Intake Checks action uses it so the button spans the card body.
- `Stepper` draws one rail from the first marker to the last. The horizontal track now spans the content width and fills to the current step.

### Fixed

- The Intake discrepancy alert now says "1 line needs review" instead of "1 lines need review".
- The Intake Checks panel uses one gap and a full-width action, so the stat tiles, alert and button share the same margins.
- Clicking an Orders run row opens that run's detail. The detail loads the clicked run's data instead of a fixed sample.

No component, runtime dependency, design token or colour pair was added. The component count stays 52. Both new scenes are illustrative and are not exported from the package.

## [0.17.0] - 2026-12-04

### Added

- Intake example at `/examples/intake`: a receiving flow with a `Stepper`, per-line `NumberInput` counts, `Stat` checks, a variance `Alert` and an `AlertDialog` that confirms the post and locks the count.
- Settings example at `/examples/settings`: `Tabs` over general, notification and access panels, with `Switch`, `RadioGroup`, `Select`, a member `Table`, a local save `Toast`, reset, and a danger `AlertDialog` for deletion.
- The examples gallery lists all three scenes: Operations, Intake and Settings.

### Changed

- Removed the fixed "All examples" link from the examples layout. Every scene's `Breadcrumbs` already links to the gallery, and the fixed link overlapped the Settings save bar at 1440 and 420.

No component, runtime dependency, design token or colour pair was added. The component count stays 52. Both scenes are illustrative and are not exported from the package.

## [0.16.0] - 2026-12-04

### Added

- `Spinner`: a labelled `role="status"` with a decorative, token-driven ring in three sizes, slowed under `prefers-reduced-motion`.
- `Link`: a native anchor with `default` and `subtle` variants, an `external` flag that sets `target` and `rel`, and a token focus ring.
- `VisuallyHidden`: screen reader text as a span or a div, with no effect on focusable children.
- `Stepper`: an ordered list that marks complete, current and upcoming steps, sets `aria-current="step"` on the current step, and supports horizontal and vertical layouts.
- `AlertDialog`: a native `role="alertdialog"` with bindable `open`, confirm and cancel callbacks, a danger variant, and Escape treated as cancel.

No runtime dependency, design token or colour pair was added. The component count moves 47 to 52.

### Fixed

- `Stat` now inherits the active corner preset through `--fw-radius-md`, matching `Card`.
- The Operations example stretches the Floor capacity card to the Order queue height instead of leaving it short.

## [0.15.0] - 2026-12-04

### Added

- Examples track: illustrative pages under `src/routes/examples/`, built only from public components and never exported from the package. The gallery links to the Operations dashboard, which composes `AppShell`, `Breadcrumbs`, `SegmentedControl`, `Stat`, `Card`, `Table`, `Badge`, `Meter`, `Progress`, `Timeline`, `Pagination` and `Button`. The root layout drops the docs rail on scene paths, and `examples.test.ts` audits imports and tokens. No new component, dependency or design token; the component count stays 47.

## [0.14.0] - 2026-12-04

### Added

- `DataGrid`: a `role="grid"` table with sortable headers that cycle ascending, descending and unsorted, single-row selection, and one roving tab stop across body cells with arrow, Home/End and Ctrl+Home/End movement. `data-grid-model` adds stable `sortRows` and `compareCells`. No runtime dependency and no new token.

## [0.13.0] - 2026-12-04

### Added

- `TreeView`: a nested tree with `role="tree"`, roving focus, Arrow and Home/End movement, ArrowRight and ArrowLeft expand/collapse, and Enter or Space selection. `tree-model` adds `flattenVisible`. No runtime dependency and no new token.

## [0.12.0] - 2026-12-03

### Added

- `DatePicker`: an ISO text field and a `Calendar` in a `Popover`. A valid typed date or a picked day sets the bound value, selecting a day returns focus to the field, and Escape closes the calendar. Invalid or out-of-range text shows an error without changing the value.

### Changed

- `Calendar` gains optional `min` and `max` bounds: out-of-range days are disabled, the month buttons disable at the bounds, and keyboard movement clamps to the range. The `calendar-model` gains `compareIsoDates` and `clampIsoDate`.

## [0.11.0] - 2026-12-03

### Added

- `Calendar`: a six-week month grid with roving focus, arrow keys by day and week, Home and End to the week edges, PageUp and PageDown by month, and Enter or Space to select. `role="grid"` with weekday column headers, `aria-selected` on the selected cell and a polite live month heading. Dates are plain `YYYY-MM-DD` strings and the component adds no date library.

## [0.10.0] - 2026-12-03

### Added

- `Tag`: a neutral label chip with an optional dismiss button named `Remove {label}` that calls a caller callback.
- `Timeline`: an ordered list of events with a decorative marker, a title, an optional `time` stamp and an optional body.
- `DescriptionList`: grouped `dt` and `dd` pairs in a `dl` with stacked and inline layouts.
- `Meter`: a `role="meter"` bar with ARIA values and a fill that follows the HTML gauge rule for the low, high and optimum thresholds, coloured with the success, warning and danger tokens.
- `Kbd`: a key cap on the mono face with a sunken fill and a small radius, not focusable.

## [0.9.0] - 2026-12-03

### Added

- `ContextMenu`: a region that opens a `role="menu"` on right-click or Shift+F10, clamps to the viewport, moves with the arrow, Home and End keys, selects with Enter, and returns focus on Escape.
- `HoverCard`: a delayed hover and focus card with non-interactive `role="tooltip"` content, flip on four sides, and Escape to close at once.
- `ScrollArea`: a named `role="region"` with a keyboard tab stop, an optional max height, and token-styled scrollbars in both engines.
- `Separator`: a horizontal or vertical rule that keeps its separator role by default, or hides from assistive technology in decorative mode.

### Changed

- The `Popover` flip rule moved to `placement.ts` as `resolvePlacement`, so `Popover` and `HoverCard` share one anchored-position contract. `Popover`'s behaviour is unchanged.

## [0.8.0] - 2026-12-01

### Added

- `Slider`: a native range input with a label, hint, bound value, min, max and step, plus optional value readout and formatter.
- `NumberInput`: a number input with stepped buttons that clamp at each bound, and a clamp on a typed value.
- `FileInput`: the native file picker behind a label button, the chosen file names, and a clear action. No upload.
- `SegmentedControl`: a radiogroup of buttons with roving tabindex, arrow, Home and End keys, and an optional form value.
- `Popover`: an anchored, non-modal dialog with flip on four sides, Escape to close and return focus, and outside-pointer dismissal.

### Fixed

- A publish now ships the library: `prepack` runs the package build, so `npm pack` and `npm publish` include `dist/` instead of three metadata files. A `package-contents` gate pins the tarball, the export targets and the `svelte` peer range, and `docs/publishing.md` records the release procedure.
- `Field`: the hint now follows the control and the error modifier is `fw-field--error`, matching `Input`, `Select` and `Textarea`, so the same class names resolve to one layout.
- `Combobox` and `CommandPalette` advertise a listbox only while it is rendered: `aria-expanded` is false and `aria-controls` and `aria-activedescendant` are absent when the list is closed or has no matches, so assistive technology no longer follows a dangling id.
- `Tabs` scopes tab and panel ids per instance and renders a panel for every tab, so two tab sets can share a page and no tab's `aria-controls` points at a missing panel.

### Changed

- The profile, mode and corner-preset counts are gone from `README.md` and the six route pages, seven files in all. `src/lib/tokens/tokens.json` owns those numbers, no gate read the restatements, and the prose now points at the source instead of copying it.
- The contrast-pair counts in `README.md` and the three route pages are now checked against the pair list. `scripts/contrast-pairs.mjs` holds the list that `npm run contrast` measures, and `src/lib/count-claims.test.ts` fails when a restated total, per-mode count or text/structural split disagrees with it.
- `Dialog`, `Drawer` and `CommandPalette` call one modal guard, `dialog-modal.ts`, instead of holding three byte-identical copies of it. The guard's behaviour is unchanged and the three component suites are unedited.
- `src/lib/components/aria-references.test.ts` gates IDREF integrity across components: it renders `Combobox`, `CommandPalette` and `Tabs` through their closed, open, empty-result and two-instance states, then fails when any `aria-controls`, `aria-activedescendant`, `aria-labelledby` or `aria-describedby` token names an element outside that component's own tree.

## [0.7.0] - 2026-11-27

### Added

- `Breadcrumbs`: a `nav` landmark with an ordered list, an optional accessible name, anchors on ancestor items and `aria-current="page"` on the current item.
- `Tooltip`: a button trigger that shows a text tooltip on hover and focus, wires `aria-describedby` while open, and hides on Escape without moving focus.
- `Menu`: a trigger button with a `role="menu"` popup, arrow and Home/End navigation, Enter or click to select, and Escape or Tab to close with focus back on the trigger.
- `EmptyState`: a decorative mark slot, a title, an optional description and an optional action snippet, with the action always interactive.
- `Skeleton`: an aria-hidden placeholder with line, block and circle shapes built from radius tokens.
- `Progress`: a role="progressbar" bar with aria-valuenow/min/max, a custom max, clamped values and an indeterminate state that omits aria-valuenow.
- `Accordion`: native details and summary items in one-open or multiple mode, with aria-expanded on each summary.
- `Avatar`: an image with a required alt, an initials fallback derived from the name, and sm/md/lg sizes.
- `Drawer`: a native `dialog` pinned to the start or end edge, reusing the `Dialog` guard and the native focus return.
- `CommandPalette`: a native dialog with a search input and a grouped listbox, reusing `filterOptions` and `stepIndex` from the Combobox model, with Enter to invoke and Escape to clear.

### Changed

- The hand-maintained count claims in `README.md`, `/` and `/components` are now checked against the exported component list by `src/lib/count-claims.test.ts`, so a stale claim fails `npm test`.
- The four gates also run in GitHub Actions (`.github/workflows/gates.yml`) on push to `main` and on every pull request, so a failure appears on the pull request instead of only in whichever session last ran them. `src/lib/workflow-gates.test.ts` pins the step order and that every gate step is fatal; `actionlint` checks the YAML. The checks are advisory: `main` has no branch protection yet, so they do not block a merge.

### Fixed

- A busy `Button` rendered as a link cancels activation, so a disabled action no longer navigates on a pointer click. `aria-disabled` and `tabindex="-1"` never stopped the default action on their own.

## [0.5.0] - 2026-11-26

### Added

- Five form controls: `Checkbox`, `RadioGroup`, `Switch`, `Textarea` and `Combobox`, each with typed props, token-only CSS, behavioural tests and a demo on `/components`.
- `Combobox` implements the ARIA combobox contract: `aria-expanded`, `aria-controls`, `aria-activedescendant`, arrow navigation, Enter to select, and Escape to close and restore the query.

## [0.4.0] - 2026-11-26

### Added

- A corners axis with three presets, `sharp`, `soft` and `round`, emitted as `[data-corners="<id>"]`. `sharp` is the default.
- `/corners` with live samples of every preset and the radius scale.

### Changed

- Radius left `primitives` for the top-level `corners` object. `--fw-radius-*` names are unchanged.
- `Button`, `Input` and `Select` take their radius from `--fw-radius-sm`, and `Card` from `--fw-radius-md`, so they follow the preset.
- Documentation no longer claims zero radius as a global invariant.

## [0.3.0] - 2026-11-26

### Changed

- Renamed the repository, npm package and documentation to Design Kit. The package is now `@ultus-net/design-kit`, so consumers change one import specifier. The `fw` token prefix and every custom property name are unchanged.
- Added the design spec for corner presets and the 29-component range at `docs/design/2026-11-26-design-kit-shape-and-components.md`.

## [0.2.0] - 2026-11-24

### Added

- Three palette profiles, `blueprint`, `oxide` and `ledger`, each with a light and a dark mode and all 27 semantic tokens.
- `Table`, `Tabs`, `Dialog`, `Toast`, `Field` and `Pagination` components.
- `npm test`: a vitest suite covering the token schema and the interactive components.
- `/profiles` route with a live switcher, anchors and every measured pair.

### Changed

- `tokens.json` now exposes `profiles` instead of `themes`. Reading the file directly is a breaking change; importing `tokens.css` is not.
- `npm run contrast` measures 186 pairs across three profiles instead of 62.
- `Input` and `Select` forward `id` and arbitrary ARIA attributes, so `Field` can wire them.

## [0.1.0] - 2026-11-23

### Added

- Blueprint token model: one primitive ramp and two themes, `formwork-light` (whiteprint) and `formwork-dark` (cyanotype).
- Contrast gate: 31 pairs per theme, 62 measurements, non-zero exit on regression.
- Self-hosted Bricolage Grotesque and JetBrains Mono latin subsets under the SIL Open Font License 1.1.
- Rulebook at `/guidelines` with invariants, three surfaces, type, colour and tells.

### Changed

- Components squared onto zero-radius, zero-shadow tokens.
- Danger button hover uses token-backed declarations, not a filter.
- Tailwind bridge no longer emits shadow utilities.
- Contrast gate asserts the white/black reference instead of printing it.
- Docs shell and all documentation routes migrated from section themes to the two-mode model.
- Package identity moved to `@ultus-net/formwork`, MIT.

### Fixed

- Documentation tables stack below 640px, and pannable data tables carry a scroll hint.
- Table body text sits at 14px, and the overview cards balance 3+3 and 2+2+2.
- The docs wordmark and AppShell nav links meet the 24px minimum target size.
- The site ships a favicon, so no page logs a 404.

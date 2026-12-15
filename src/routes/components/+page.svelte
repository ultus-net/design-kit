<script lang="ts">
  import Alert from '$lib/components/Alert.svelte';
  import AppShell from '$lib/components/AppShell.svelte';
  import Badge from '$lib/components/Badge.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Input from '$lib/components/Input.svelte';
  import Select from '$lib/components/Select.svelte';
  import Stat from '$lib/components/Stat.svelte';
  import PageHeader from '$lib/components/PageHeader.svelte';
  import AccordionDemo from '../_demos/AccordionDemo.svelte';
  import AlertDialogDemo from '../_demos/AlertDialogDemo.svelte';
  import AvatarDemo from '../_demos/AvatarDemo.svelte';
  import BarChartDemo from '../_demos/BarChartDemo.svelte';
  import BreadcrumbsDemo from '../_demos/BreadcrumbsDemo.svelte';
  import CalendarDemo from '../_demos/CalendarDemo.svelte';
  import CheckboxDemo from '../_demos/CheckboxDemo.svelte';
  import ComboboxDemo from '../_demos/ComboboxDemo.svelte';
  import CommandPaletteDemo from '../_demos/CommandPaletteDemo.svelte';
  import ContextMenuDemo from '../_demos/ContextMenuDemo.svelte';
  import DataGridDemo from '../_demos/DataGridDemo.svelte';
  import DatePickerDemo from '../_demos/DatePickerDemo.svelte';
  import DateRangePickerDemo from '../_demos/DateRangePickerDemo.svelte';
  import DescriptionListDemo from '../_demos/DescriptionListDemo.svelte';
  import DialogDemo from '../_demos/DialogDemo.svelte';
  import DrawerDemo from '../_demos/DrawerDemo.svelte';
  import EmptyStateDemo from '../_demos/EmptyStateDemo.svelte';
  import FieldDemo from '../_demos/FieldDemo.svelte';
  import FileInputDemo from '../_demos/FileInputDemo.svelte';
  import HoverCardDemo from '../_demos/HoverCardDemo.svelte';
  import KbdDemo from '../_demos/KbdDemo.svelte';
  import LinkDemo from '../_demos/LinkDemo.svelte';
  import MenuDemo from '../_demos/MenuDemo.svelte';
  import MeterDemo from '../_demos/MeterDemo.svelte';
  import MoneyInputDemo from '../_demos/MoneyInputDemo.svelte';
  import NumberInputDemo from '../_demos/NumberInputDemo.svelte';
  import PaginationDemo from '../_demos/PaginationDemo.svelte';
  import PageHeaderDemo from '../_demos/PageHeaderDemo.svelte';
  import PopoverDemo from '../_demos/PopoverDemo.svelte';
  import ProgressDemo from '../_demos/ProgressDemo.svelte';
  import RadioGroupDemo from '../_demos/RadioGroupDemo.svelte';
  import RichTextEditorDemo from '../_demos/RichTextEditorDemo.svelte';
  import ScrollAreaDemo from '../_demos/ScrollAreaDemo.svelte';
  import SearchFieldDemo from '../_demos/SearchFieldDemo.svelte';
  import SegmentedControlDemo from '../_demos/SegmentedControlDemo.svelte';
  import SeparatorDemo from '../_demos/SeparatorDemo.svelte';
  import SkeletonDemo from '../_demos/SkeletonDemo.svelte';
  import SliderDemo from '../_demos/SliderDemo.svelte';
  import SparklineDemo from '../_demos/SparklineDemo.svelte';
  import SpinnerDemo from '../_demos/SpinnerDemo.svelte';
  import SplitPaneDemo from '../_demos/SplitPaneDemo.svelte';
  import StepperDemo from '../_demos/StepperDemo.svelte';
  import SwitchDemo from '../_demos/SwitchDemo.svelte';
  import TableDemo from '../_demos/TableDemo.svelte';
  import TabsDemo from '../_demos/TabsDemo.svelte';
  import TagDemo from '../_demos/TagDemo.svelte';
  import TagInputDemo from '../_demos/TagInputDemo.svelte';
  import TextareaDemo from '../_demos/TextareaDemo.svelte';
  import TimelineDemo from '../_demos/TimelineDemo.svelte';
  import ToastDemo from '../_demos/ToastDemo.svelte';
  import ToolbarDemo from '../_demos/ToolbarDemo.svelte';
  import TooltipDemo from '../_demos/TooltipDemo.svelte';
  import TreeViewDemo from '../_demos/TreeViewDemo.svelte';
  import UserMenuDemo from '../_demos/UserMenuDemo.svelte';
  import VisuallyHiddenDemo from '../_demos/VisuallyHiddenDemo.svelte';

  let email = $state('dispatch@example.com');
  let density = $state('compact');
  let loading = $state(false);

  const options = [
    { value: 'compact', label: 'Compact' },
    { value: 'default', label: 'Default' }
  ];
</script>

<PageHeader
  title="Components"
  lede="Sixty-three Svelte 5 components built on tokens only. Props are typed, markup is plain, and no component requires Tailwind."
/>

{#snippet shellBrand()}
  <a href="/">Design Kit</a>
{/snippet}

{#snippet shellSidebar()}
  <a href="/components" aria-current="location">Components</a>
  <a href="/guidelines">Guidelines</a>
{/snippet}

{#snippet shellActions()}
  <Button size="sm" href="/guidelines">Guidelines</Button>
{/snippet}

<section class="block">
  <h2>PageHeader</h2>
  <p class="note">
    The eyebrow, title, lede and an optional actions snippet. Every documentation page and this
    component page render their own header with it; the sample sets <code>level=2</code> so the
    page keeps one level-one heading.
  </p>
  <PageHeaderDemo />
</section>

<section class="block">
  <h2>Button</h2>
  <p class="note">Primary, secondary, ghost and danger, in three sizes, with disabled and loading states.</p>
  <div class="row">
    <Button>Primary</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="danger">Delete order</Button>
  </div>
  <div class="row">
    <Button size="sm">Small</Button>
    <Button size="md">Medium</Button>
    <Button size="lg">Large</Button>
  </div>
  <div class="row">
    <Button disabled>Disabled</Button>
    <Button loading={loading} onclick={() => (loading = !loading)}>
      {loading ? 'Loaded' : 'Toggle loading'}
    </Button>
  </div>
</section>

<section class="block">
  <h2>Input and Select</h2>
  <div class="form-grid">
    <Input
      label="Email"
      bind:value={email}
      type="email"
      hint="Confirmations go to this address."
      required
    />
    <Input label="Reference" value="FW-10428" hint="Read only in the demo." disabled />
    <Select
      label="Density"
      bind:value={density}
      options={options}
      hint="Sets row height in dense tools."
    />
    <Input label="Project key" value="blueprint-021" error="This key already exists." />
  </div>
</section>

<section class="block">
  <h2>SearchField</h2>
  <p class="note">
    A labelled native search input with a bindable value, an optional hint, a clear control that
    appears only when there is a query, and an <code>onsearch</code> callback on Enter.
  </p>
  <SearchFieldDemo />
</section>

<section class="block">
  <h2>Checkbox</h2>
  <p class="note">Native checkboxes with label, hint, error and an indeterminate state.</p>
  <CheckboxDemo />
</section>

<section class="block">
  <h2>RadioGroup</h2>
  <p class="note">Native radios in a fieldset, sharing one name, with arrow-key selection and a bound value.</p>
  <RadioGroupDemo />
</section>

<section class="block">
  <h2>Switch</h2>
  <p class="note">A native button with role switch, a bound checked state and Space to toggle.</p>
  <SwitchDemo />
</section>

<section class="block">
  <h2>Textarea</h2>
  <p class="note">A native textarea with typed rows, label, hint and error wiring.</p>
  <TextareaDemo />
</section>

<section class="block">
  <h2>RichTextEditor</h2>
  <p class="note">
    A Markdown editor over a native textarea: a toolbar and shortcuts wrap the selection, paste
    accepts plain text only, a preview renders the strict allowlist escaped, and maxLength counts
    and announces the limit.
  </p>
  <RichTextEditorDemo />
</section>

<section class="block">
  <h2>Slider</h2>
  <p class="note">A native range input with a bound value, min, max, step, an optional readout and a formatter.</p>
  <SliderDemo />
</section>

<section class="block">
  <h2>NumberInput</h2>
  <p class="note">A number input with stepped buttons that clamp at the bounds, plus a clamp on a typed value.</p>
  <NumberInputDemo />
</section>

<section class="block">
  <h2>MoneyInput</h2>
  <p class="note">
    A labelled amount field with an ISO 4217 currency selection, a bindable minor-unit value and
    locale-aware display. Parsing rejects invalid or negative input with an inline error and keeps
    the previous value.
  </p>
  <MoneyInputDemo />
</section>

<section class="block">
  <h2>FileInput</h2>
  <p class="note">The native file picker behind a label button, the chosen names, and a clear action. No upload.</p>
  <FileInputDemo />
</section>

<section class="block">
  <h2>SegmentedControl</h2>
  <p class="note">A radiogroup of buttons with roving tabindex, arrow, Home and End keys, and an optional form value.</p>
  <SegmentedControlDemo />
</section>

<section class="block">
  <h2>Toolbar</h2>
  <p class="note">
    A labelled <code>role="toolbar"</code> with one roving tab stop. Arrow keys move between the
    buttons, links and selects it contains, Home and End jump to the ends, and a disabled action
    is skipped. Events from a nested input keep their own arrow keys.
  </p>
  <ToolbarDemo />
</section>

<section class="block">
  <h2>Combobox</h2>
  <p class="note">An ARIA combobox over caller-supplied options with arrow navigation, Enter to select and Escape to restore the query.</p>
  <ComboboxDemo />
</section>

<section class="block">
  <h2>CommandPalette</h2>
  <p class="note">A native dialog with grouped results, the Combobox keyboard contract, and Escape to clear the query.</p>
  <CommandPaletteDemo />
</section>

<section class="block">
  <h2>Breadcrumbs</h2>
  <p class="note">A nav landmark over an ordered list, anchors on ancestor items and aria-current on the current page.</p>
  <BreadcrumbsDemo />
</section>

<section class="block">
  <h2>Link</h2>
  <p class="note">A native anchor with an accent or subtle variant, an external flag that sets <code>target</code> and <code>rel</code>, and a token focus ring.</p>
  <LinkDemo />
</section>

<section class="block">
  <h2>Avatar</h2>
  <p class="note">An image whose alt the type requires alongside <code>src</code>, an initials fallback whose accessible name is the full name, and sm/md/lg sizes. An empty name renders a decorative placeholder.</p>
  <AvatarDemo />
</section>

<section class="block">
  <h2>Badge</h2>
  <div class="row">
    <Badge variant="neutral">Neutral</Badge>
    <Badge variant="success">Matched</Badge>
    <Badge variant="warning">Held</Badge>
    <Badge variant="danger">Unmatched</Badge>
    <Badge variant="info">New</Badge>
    <Badge variant="review">Needs review</Badge>
  </div>
</section>

<section class="block">
  <h2>BarChart</h2>
  <p class="note">A labelled bar list over labelled values, with proportional widths against the largest value or an explicit <code>max</code>, and an optional value formatter.</p>
  <BarChartDemo />
</section>

<section class="block">
  <h2>Accordion</h2>
  <p class="note">Native details and summary items, one-open or multiple, with aria-expanded on each summary.</p>
  <AccordionDemo />
</section>

<section class="block">
  <h2>Alert</h2>
  <div class="alerts">
    <Alert variant="success" title="Import complete">42 orders landed in the queue.</Alert>
    <Alert variant="warning" title="Three orders held">Address lines need a human check.</Alert>
    <Alert variant="danger" title="Import failed">The carrier feed returned an invalid payload.</Alert>
    <Alert variant="info" title="Cut-off at 14:00">Orders after the cut-off ship the next business day.</Alert>
  </div>
</section>

<section class="block">
  <h2>Card and Stat</h2>
  <div class="grid">
    <Card title="Today">
      <p>18 orders imported, 3 held for review, 15 sent to the floor.</p>
    </Card>
    <Stat label="Queue depth" value="128" delta="12 fewer than yesterday" tone="success" />
    <Stat label="Held orders" value="3" delta="Needs review" tone="warning" />
  </div>
</section>

<section class="block">
  <h2>Table</h2>
  <p class="note">Default and dense rows, tabular numerals, and a scroll region that takes keyboard focus.</p>
  <TableDemo />
</section>

<section class="block">
  <h2>ScrollArea</h2>
  <p class="note">A named <code>role="region"</code> with a keyboard tab stop, an optional max height, and token-styled scrollbars in both engines.</p>
  <ScrollAreaDemo />
</section>

<section class="block">
  <h2>SplitPane</h2>
  <p class="note">Three labelled regions with their own scroll containers. Above 767px all three render; below it the list comes first and a row opens the detail with a back control.</p>
  <SplitPaneDemo />
</section>

<section class="block">
  <h2>Separator</h2>
  <p class="note">A horizontal or vertical rule that keeps its separator role by default, or hides from assistive technology in decorative mode.</p>
  <SeparatorDemo />
</section>

<section class="block">
  <h2>Field</h2>
  <p class="note">Label, hint and error wired through aria-describedby and aria-invalid.</p>
  <FieldDemo />
</section>

<section class="block">
  <h2>Pagination</h2>
  <p class="note">Anchors or buttons, aria-current on the active page, and an ellipsis window.</p>
  <PaginationDemo />
</section>

<section class="block">
  <h2>Tabs</h2>
  <p class="note">Roving tabindex with arrow, Home and End keys on the native button role.</p>
  <TabsDemo />
</section>

<section class="block">
  <h2>Dialog</h2>
  <p class="note">Native dialog element with showModal, a token backdrop and focus return.</p>
  <DialogDemo />
</section>

<section class="block">
  <h2>AlertDialog</h2>
  <p class="note">A native <code>role="alertdialog"</code> with confirm and cancel callbacks, a danger variant, and Escape treated as cancel.</p>
  <AlertDialogDemo />
</section>

<section class="block">
  <h2>Drawer</h2>
  <p class="note">A native dialog pinned to the start or end edge, reusing the Dialog guard and the native focus return.</p>
  <DrawerDemo />
</section>

<section class="block">
  <h2>Toast</h2>
  <p class="note">A polite live region by default, alert for danger, and no timers.</p>
  <ToastDemo />
</section>

<section class="block">
  <h2>Tooltip</h2>
  <p class="note">A button trigger that shows a text tooltip on hover and focus, wires aria-describedby while open, and hides on Escape without moving focus.</p>
  <TooltipDemo />
</section>

<section class="block">
  <h2>HoverCard</h2>
  <p class="note">A delayed hover and focus card with non-interactive content, a <code>role="tooltip"</code> name, flip on four sides, and Escape to close at once.</p>
  <HoverCardDemo />
</section>

<section class="block">
  <h2>Menu</h2>
  <p class="note">A trigger button with a <code>role="menu"</code> popup, arrow and Home/End navigation, Enter or click to select, and Escape or Tab to close with focus back on the trigger.</p>
  <MenuDemo />
</section>

<section class="block">
  <h2>UserMenu</h2>
  <p class="note">An account entry point that composes <code>Avatar</code> and <code>Menu</code>: the trigger shows the avatar and the name, the popup header carries the name and email, and the items and their selection callback come from props.</p>
  <UserMenuDemo />
</section>

<section class="block">
  <h2>ContextMenu</h2>
  <p class="note">A region that opens a <code>role="menu"</code> on right-click or Shift+F10, clamps to the viewport, and moves with the arrow, Home and End keys.</p>
  <ContextMenuDemo />
</section>

<section class="block">
  <h2>Popover</h2>
  <p class="note">An anchored, non-modal dialog with flip on four sides, Escape to close and return focus, and outside-pointer dismissal.</p>
  <PopoverDemo />
</section>

<section class="block">
  <h2>EmptyState</h2>
  <p class="note">A decorative mark slot, title, optional description and optional action snippet.</p>
  <EmptyStateDemo />
</section>

<section class="block">
  <h2>Skeleton</h2>
  <p class="note">An <code>aria-hidden</code> placeholder with line, block and circle shapes built from radius tokens.</p>
  <SkeletonDemo />
</section>

<section class="block">
  <h2>Progress</h2>
  <p class="note">A <code>role="progressbar"</code> bar with ARIA values, a custom max and an indeterminate state that omits <code>aria-valuenow</code>, <code>aria-valuemin</code> and <code>aria-valuemax</code>.</p>
  <ProgressDemo />
</section>

<section class="block">
  <h2>Sparkline</h2>
  <p class="note">A labelled <code>role="img"</code> polyline over a numeric series, normalised to its viewBox, with a flat midline for a single value and four tone variants.</p>
  <SparklineDemo />
</section>

<section class="block">
  <h2>Spinner</h2>
  <p class="note">A labelled <code>role="status"</code> with a decorative ring in three sizes, slowed under reduced motion.</p>
  <SpinnerDemo />
</section>

<section class="block">
  <h2>Stepper</h2>
  <p class="note">An ordered list that marks complete, current and upcoming steps, with <code>aria-current="step"</code> and a horizontal or vertical layout.</p>
  <StepperDemo />
</section>

<section class="block">
  <h2>Tag</h2>
  <p class="note">A neutral chip with a label and an optional dismiss button named <code>{'Remove {label}'}</code>. Dismissing a tag calls the caller's callback.</p>
  <TagDemo />
</section>

<section class="block">
  <h2>TagInput</h2>
  <p class="note">
    A labelled chip field over a bindable string array. Enter or a comma adds a trimmed value,
    duplicates are ignored, Backspace on an empty input removes the last chip, and each chip's
    dismiss control removes it.
  </p>
  <TagInputDemo />
</section>

<section class="block">
  <h2>Timeline</h2>
  <p class="note">An ordered list of events with a decorative marker, a title, an optional <code>time</code> stamp and an optional body.</p>
  <TimelineDemo />
</section>

<section class="block">
  <h2>DescriptionList</h2>
  <p class="note">Grouped <code>dt</code> and <code>dd</code> pairs in a <code>dl</code>, with a stacked or inline layout.</p>
  <DescriptionListDemo />
</section>

<section class="block">
  <h2>Meter</h2>
  <p class="note">A <code>role="meter"</code> bar whose fill follows the HTML gauge rule for low, high and optimum thresholds, using the success, warning and danger tokens.</p>
  <MeterDemo />
</section>

<section class="block">
  <h2>Kbd</h2>
  <p class="note">A key cap on the mono face with a sunken fill and a small radius. It is not focusable.</p>
  <KbdDemo />
</section>

<section class="block">
  <h2>VisuallyHidden</h2>
  <p class="note">Screen reader text that stays in the accessibility tree, as a span or a div. It never hides a focusable child.</p>
  <VisuallyHiddenDemo />
</section>

<section class="block">
  <h2>Calendar</h2>
  <p class="note">A six-week month grid with roving focus, arrow and page keys, Home and End, a live month heading and one selectable day. Enter or Space selects the focused day. Dates are plain <code>YYYY-MM-DD</code> strings and the component adds no date library.</p>
  <CalendarDemo />
</section>

<section class="block">
  <h2>DatePicker</h2>
  <p class="note">An ISO text field with a parsed date and a calendar in a popover. Days outside the <code>min</code> and <code>max</code> bounds are disabled, selecting a day returns focus to the field, and Escape closes the calendar. No date library.</p>
  <DatePickerDemo />
</section>

<section class="block">
  <h2>DateRangePicker</h2>
  <p class="note">Two ISO dates in one calendar. The first pick sets the start, the second sets the end and closes the calendar, and an earlier second pick reorders the pair. Days between the endpoints are tinted, <code>min</code> and <code>max</code> bound the whole range, and Clear returns to the empty state.</p>
  <DateRangePickerDemo />
</section>

<section class="block">
  <h2>TreeView</h2>
  <p class="note">
    A nested tree with <code>role="tree"</code>, roving focus, Arrow and Home/End movement on the visible rows, and Right/Left expand/collapse or child/parent navigation. Enter or Space selects a node, and the twisty glyph toggles expansion without selection.
  </p>
  <TreeViewDemo />
</section>

<section class="block">
  <h2>DataGrid</h2>
  <p class="note">
    A <code>role="grid"</code> table with sortable headers that cycle ascending, descending and
    unsorted, one selected row, and a single roving tab stop across body cells. Arrows, Home and
    End, and Ctrl with Home or End move focus, PageDown and PageUp change the page, and Space
    selects the row. Paging is optional through a bindable <code>page</code> and
    <code>pageSize</code>, renders a <code>Pagination</code> control, and returns to page 1 on a
    sort. Sorting is stable and caller-owned, with no table library.
  </p>
  <DataGridDemo />
</section>

<section class="block">
  <h2>AppShell</h2>
  <p class="note">
    Brand, nav, sidebar and actions are snippets. The sidebar stacks above the content below the
    shell breakpoint. The demo is content-height rather than viewport-height.
  </p>
  <div class="shell">
    <AppShell
      height="content"
      brand={shellBrand}
      sidebar={shellSidebar}
      sidebarLabel="Component sections"
      actions={shellActions}
    >
      <p>Page content sits on the page surface inside the shell.</p>
    </AppShell>
  </div>
</section>

<style>
  .note {
    max-width: 70ch;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xs);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--fw-space-3);
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
    gap: var(--fw-space-4);
  }

  .alerts {
    display: grid;
    gap: var(--fw-space-3);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
    gap: var(--fw-space-4);
    align-items: start;
  }

  .shell {
    overflow: hidden;
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-md);
  }

  @media (max-width: 420px) {
    .row :global(.fw-button) {
      min-width: 0;
      flex: 1 1 100%;
    }
  }
</style>

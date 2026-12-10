<script lang="ts">
  import { tick } from 'svelte';
  import Calendar from './Calendar.svelte';
  import Popover from './Popover.svelte';
  import { compareIsoDates, dayLabel, parseIsoDate, toIsoDate } from './calendar-model';

  interface DateRange {
    start: string | null;
    end: string | null;
  }

  interface Props {
    label: string;
    value?: DateRange;
    min?: string;
    max?: string;
    weekStartsOn?: 0 | 1;
    onSelect?: (range: DateRange) => void;
  }

  let {
    label,
    value = $bindable({ start: null, end: null }),
    min,
    max,
    weekStartsOn = 1,
    onSelect
  }: Props = $props();

  function normalise(candidate?: string): string | undefined {
    const parsed = candidate ? parseIsoDate(candidate) : null;
    return parsed ? toIsoDate(parsed.year, parsed.month, parsed.day) : undefined;
  }

  const minIso = $derived(normalise(min));
  const maxIso = $derived(normalise(max));
  const calendarLabel = $derived(`${label} calendar`);
  const empty = $derived(!value.start && !value.end);
  const summary = $derived.by(() => {
    const start = formatDate(value.start);
    if (!start) return 'No dates selected';
    if (!value.end) return `From ${start}`;
    if (value.start === value.end) return start;
    return `${start} to ${formatDate(value.end)}`;
  });

  let open = $state(false);
  let root: HTMLDivElement;

  function formatDate(iso: string | null): string {
    const parsed = iso ? parseIsoDate(iso) : null;
    return parsed ? dayLabel(parsed) : '';
  }

  function inBounds(iso: string): boolean {
    if (minIso && compareIsoDates(iso, minIso) < 0) return false;
    if (maxIso && compareIsoDates(iso, maxIso) > 0) return false;
    return true;
  }

  function nextRange(current: DateRange, iso: string): DateRange {
    if (!current.start || current.end) return { start: iso, end: null };
    if (compareIsoDates(iso, current.start) < 0) return { start: iso, end: current.start };
    return { start: current.start, end: iso };
  }

  function pick(iso: string) {
    if (!inBounds(iso)) return;
    const next = nextRange(value, iso);
    value = next;
    onSelect?.(next);
    if (next.start && next.end) void closeAndFocusTrigger();
  }

  function clear() {
    const next: DateRange = { start: null, end: null };
    value = next;
    onSelect?.(next);
    if (open) void closeAndFocusTrigger();
  }

  async function closeAndFocusTrigger() {
    open = false;
    await tick();
    root?.querySelector<HTMLButtonElement>('.fw-popover__trigger')?.focus();
  }
</script>

<div class="fw-daterange" role="group" aria-label={label} bind:this={root}>
  <div class="fw-daterange__row">
    <p class="fw-daterange__value" aria-live="polite">{summary}</p>
    <div class="fw-daterange__actions">
      <Popover label="Choose dates" contentLabel={calendarLabel} bind:open>
        <Calendar
          label={calendarLabel}
          value={value.start ?? ''}
          rangeStart={value.start ?? undefined}
          rangeEnd={value.end ?? undefined}
          {min}
          {max}
          {weekStartsOn}
          onSelect={pick}
        />
      </Popover>
      <button
        type="button"
        class="fw-daterange__clear"
        aria-label={`Clear ${label}`}
        disabled={empty}
        onclick={clear}
      >
        Clear
      </button>
    </div>
  </div>
</div>

<style>
  .fw-daterange {
    display: grid;
    gap: var(--fw-space-2);
    inline-size: min(100%, 26rem);
    font-family: var(--fw-font-body);
  }

  .fw-daterange__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--fw-space-2);
  }

  .fw-daterange__value {
    flex: 1 1 12rem;
    min-inline-size: 0;
    margin: 0;
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-daterange__actions {
    position: relative;
    display: flex;
    gap: var(--fw-space-2);
    align-items: center;
  }

  /* Anchor the calendar to the action row, not the trigger button. */
  .fw-daterange__actions :global(.fw-popover) {
    position: static;
  }

  .fw-daterange__clear {
    padding: var(--fw-space-2) var(--fw-space-3);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-sm);
    background: transparent;
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-medium);
    cursor: pointer;
  }

  .fw-daterange__clear:hover:not(:disabled) {
    background: var(--fw-sunken);
  }

  .fw-daterange__clear:disabled {
    color: var(--fw-text-muted);
    cursor: default;
  }

  .fw-daterange__clear:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }
</style>

<script lang="ts">
  import { tick, untrack } from 'svelte';
  import {
    addDays,
    addMonthsClamped,
    buildMonthGrid,
    clampIsoDate,
    compareIsoDates,
    dayLabel,
    daysInMonth,
    monthLabel,
    parseIsoDate,
    toIsoDate,
    weekdayHeaders,
    weekdayOf,
    type CalendarDay,
    type CivilDate
  } from './calendar-model';

  interface Props {
    label: string;
    value?: string;
    /** Inclusive range endpoints. When set, these drive selection and highlight. */
    rangeStart?: string;
    rangeEnd?: string;
    weekStartsOn?: 0 | 1;
    min?: string;
    max?: string;
    onSelect?: (iso: string) => void;
  }

  let {
    label,
    value = $bindable(''),
    rangeStart,
    rangeEnd,
    weekStartsOn = 1,
    min,
    max,
    onSelect
  }: Props = $props();

  const today: CivilDate = (() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  })();

  function normaliseIso(candidate?: string): string | undefined {
    const parsed = candidate ? parseIsoDate(candidate) : null;
    return parsed ? toIsoDate(parsed.year, parsed.month, parsed.day) : undefined;
  }

  const minIso = $derived(normaliseIso(min));
  const maxIso = $derived(normaliseIso(max));
  const rangeStartIso = $derived(normaliseIso(rangeStart));
  const rangeEndIso = $derived(normaliseIso(rangeEnd));

  function isoOf(date: CivilDate): string {
    return toIsoDate(date.year, date.month, date.day);
  }

  function isSelected(iso: string): boolean {
    if (rangeStartIso || rangeEndIso) return iso === rangeStartIso || iso === rangeEndIso;
    return iso === value;
  }

  function isBetween(iso: string): boolean {
    if (!rangeStartIso || !rangeEndIso) return false;
    const low = compareIsoDates(rangeStartIso, rangeEndIso) <= 0 ? rangeStartIso : rangeEndIso;
    const high = low === rangeStartIso ? rangeEndIso : rangeStartIso;
    return compareIsoDates(iso, low) > 0 && compareIsoDates(iso, high) < 0;
  }

  function inRange(date: CivilDate): boolean {
    const iso = isoOf(date);
    if (minIso && compareIsoDates(iso, minIso) < 0) return false;
    if (maxIso && compareIsoDates(iso, maxIso) > 0) return false;
    return true;
  }

  function clampDate(date: CivilDate): CivilDate {
    const clamped = clampIsoDate(isoOf(date), minIso, maxIso);
    return parseIsoDate(clamped) ?? date;
  }

  let focused = $state<CivilDate>(clampDate(parseIsoDate(value) ?? today));

  // A controlled parent can set value after mount. Follow it without moving DOM
  // focus, and leave the view alone while the user navigates unselected days.
  $effect(() => {
    const parsed = parseIsoDate(value);
    if (!parsed) return;
    const current = untrack(() => focused);
    if (
      parsed.year === current.year &&
      parsed.month === current.month &&
      parsed.day === current.day
    ) {
      return;
    }
    focused = clampDate(parsed);
  });

  const focusedIso = $derived(toIsoDate(focused.year, focused.month, focused.day));
  const heading = $derived(monthLabel(focused.year, focused.month));
  const headers = $derived(weekdayHeaders(weekStartsOn));
  const todayIso = toIsoDate(today.year, today.month, today.day);
  const monthStartIso = $derived(toIsoDate(focused.year, focused.month, 1));
  const monthEndIso = $derived(
    toIsoDate(focused.year, focused.month, daysInMonth(focused.year, focused.month))
  );
  const prevDisabled = $derived(minIso ? compareIsoDates(monthStartIso, minIso) <= 0 : false);
  const nextDisabled = $derived(maxIso ? compareIsoDates(monthEndIso, maxIso) >= 0 : false);
  const weeks = $derived.by(() => {
    const cells = buildMonthGrid(focused.year, focused.month, weekStartsOn);
    const rows: CalendarDay[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  });

  let grid: HTMLTableElement;

  async function moveTo(next: CivilDate) {
    const target = clampDate(next);
    focused = target;
    await tick();
    const iso = isoOf(target);
    grid?.querySelector<HTMLButtonElement>(`[data-iso="${iso}"]`)?.focus();
  }

  function selectDay(day: CalendarDay) {
    value = day.iso;
    onSelect?.(day.iso);
    void moveTo({ year: day.year, month: day.month, day: day.day });
  }

  function shiftMonth(delta: number) {
    void moveTo(addMonthsClamped(focused.year, focused.month, focused.day, delta));
  }

  function onKeydown(event: KeyboardEvent) {
    const { year, month, day } = focused;
    const offset = (weekdayOf(year, month, day) - weekStartsOn + 7) % 7;

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        void moveTo(addDays(year, month, day, -1));
        return;
      case 'ArrowRight':
        event.preventDefault();
        void moveTo(addDays(year, month, day, 1));
        return;
      case 'ArrowUp':
        event.preventDefault();
        void moveTo(addDays(year, month, day, -7));
        return;
      case 'ArrowDown':
        event.preventDefault();
        void moveTo(addDays(year, month, day, 7));
        return;
      case 'Home':
        event.preventDefault();
        void moveTo(addDays(year, month, day, -offset));
        return;
      case 'End':
        event.preventDefault();
        void moveTo(addDays(year, month, day, 6 - offset));
        return;
      case 'PageUp':
        event.preventDefault();
        shiftMonth(-1);
        return;
      case 'PageDown':
        event.preventDefault();
        shiftMonth(1);
        return;
      default:
        return;
    }
  }
</script>

<div class="fw-calendar" role="group" aria-label={label}>
  <div class="fw-calendar__header">
    <button
      type="button"
      class="fw-calendar__nav"
      aria-label="Previous month"
      disabled={prevDisabled}
      onclick={() => shiftMonth(-1)}
    >
      <span aria-hidden="true">‹</span>
    </button>
    <p class="fw-calendar__heading" aria-live="polite" aria-atomic="true">{heading}</p>
    <button
      type="button"
      class="fw-calendar__nav"
      aria-label="Next month"
      disabled={nextDisabled}
      onclick={() => shiftMonth(1)}
    >
      <span aria-hidden="true">›</span>
    </button>
  </div>

  <table
    class="fw-calendar__grid"
    role="grid"
    aria-label={label}
    bind:this={grid}
    onkeydown={onKeydown}
  >
    <thead>
      <tr>
        {#each headers as header (header.full)}
          <th scope="col" class="fw-calendar__weekday">
            <abbr title={header.full}>{header.narrow}</abbr>
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each weeks as week, weekIndex (weekIndex)}
        <tr>
          {#each week as day (day.iso)}
            <td
              class="fw-calendar__cell"
              class:fw-calendar__cell--in-range={isBetween(day.iso)}
              role="gridcell"
              aria-selected={isSelected(day.iso)}
            >
              <button
                type="button"
                class="fw-calendar__day"
                class:fw-calendar__day--outside={!day.inMonth}
                class:fw-calendar__day--today={day.iso === todayIso}
                class:fw-calendar__day--disabled={!inRange(day)}
                data-iso={day.iso}
                aria-label={dayLabel(day)}
                aria-current={day.iso === todayIso ? 'date' : undefined}
                tabindex={day.iso === focusedIso ? 0 : -1}
                disabled={!inRange(day)}
                onclick={() => selectDay(day)}
              >
                {day.day}
              </button>
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .fw-calendar {
    display: grid;
    gap: var(--fw-space-3);
    inline-size: min(100%, 20rem);
    padding: var(--fw-space-3);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-md);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
  }

  .fw-calendar__header {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: var(--fw-space-2);
  }

  .fw-calendar__heading {
    margin: 0;
    text-align: center;
    font-size: var(--fw-font-size-body-s);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-s);
  }

  .fw-calendar__nav {
    display: inline-grid;
    place-content: center;
    inline-size: var(--fw-space-8);
    block-size: var(--fw-space-8);
    padding: 0;
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-l);
    line-height: 1;
    cursor: pointer;
  }

  .fw-calendar__nav:hover:not(:disabled) {
    background: var(--fw-sunken);
  }

  .fw-calendar__nav:disabled {
    color: var(--fw-text-muted);
    cursor: default;
  }

  .fw-calendar__grid {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
  }

  .fw-calendar__weekday {
    padding-block: var(--fw-space-1);
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    font-weight: var(--fw-weight-medium);
    line-height: var(--fw-line-height-body-xxs);
    text-align: center;
  }

  .fw-calendar__weekday abbr {
    text-decoration: none;
  }

  .fw-calendar__cell {
    padding: 1px;
    text-align: center;
  }

  .fw-calendar__cell--in-range {
    background: var(--fw-accent-tint);
  }

  .fw-calendar__day {
    inline-size: 100%;
    min-block-size: var(--fw-space-8);
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--fw-radius-sm);
    background: transparent;
    color: var(--fw-text);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xs);
    font-variant-numeric: tabular-nums;
    line-height: 1;
    cursor: pointer;
  }

  .fw-calendar__day:hover:not(:disabled) {
    background: var(--fw-sunken);
  }

  .fw-calendar__day:disabled {
    color: var(--fw-text-muted);
    cursor: default;
  }

  .fw-calendar__day--outside {
    color: var(--fw-text-muted);
  }

  .fw-calendar__cell[aria-selected='true'] .fw-calendar__day {
    border-color: var(--fw-accent);
    background: var(--fw-accent);
    color: var(--fw-on-accent);
    font-weight: var(--fw-weight-semibold);
  }

  .fw-calendar__day--today:not([aria-selected='true']) {
    border-color: var(--fw-border-strong);
  }

  .fw-calendar__nav:focus-visible,
  .fw-calendar__day:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }
</style>

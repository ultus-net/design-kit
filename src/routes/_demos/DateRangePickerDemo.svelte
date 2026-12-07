<script lang="ts">
  import DateRangePicker from '$lib/components/DateRangePicker.svelte';
  import { dayLabel, parseIsoDate } from '$lib/components/calendar-model';

  let value = $state({ start: '2026-12-10', end: '2026-12-20' });
  const selected = $derived.by(() => {
    const start = value.start ? parseIsoDate(value.start) : null;
    const end = value.end ? parseIsoDate(value.end) : null;
    if (!start) return 'No dates selected';
    if (!end) return `From ${dayLabel(start)}`;
    return `${dayLabel(start)} to ${dayLabel(end)}`;
  });
</script>

<div class="demo-stack">
  <DateRangePicker label="Reporting period" bind:value min="2026-12-01" max="2027-01-31" />
  <p class="readout">Selected: <strong>{selected}</strong></p>
  <p class="note">
    Pick a start, then an end. A click before the start swaps the pair. Days outside 1 December 2026
    to 31 January 2027 are disabled. Clear returns to the empty state, and Escape closes the calendar
    and returns focus to the trigger.
  </p>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-3);
    justify-items: start;
    max-width: 34rem;
  }

  .readout {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .readout strong {
    color: var(--fw-text);
    font-weight: var(--fw-weight-semibold);
  }

  .note {
    max-width: 60ch;
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

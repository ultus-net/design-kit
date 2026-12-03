<script lang="ts">
  import DatePicker from '$lib/components/DatePicker.svelte';
  import { dayLabel, parseIsoDate } from '$lib/components/calendar-model';

  let value = $state('2026-12-15');
  const selected = $derived.by(() => {
    const date = parseIsoDate(value);
    return date ? dayLabel(date) : 'No date selected';
  });
</script>

<div class="demo-stack">
  <DatePicker label="Delivery date" bind:value min="2026-12-10" max="2027-01-20" />
  <p class="readout">Selected: <strong>{selected}</strong></p>
  <p class="note">
    Type an ISO date (YYYY-MM-DD) or choose one from the calendar. Days outside 10 December 2026 to
    20 January 2027 are disabled. Escape closes the calendar and returns to the field.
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

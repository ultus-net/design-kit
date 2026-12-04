<script lang="ts">
  import { tick, untrack } from 'svelte';
  import Calendar from './Calendar.svelte';
  import Input from './Input.svelte';
  import Popover from './Popover.svelte';
  import { compareIsoDates, parseIsoDate, toIsoDate } from './calendar-model';

  interface Props {
    label: string;
    value?: string;
    min?: string;
    max?: string;
    weekStartsOn?: 0 | 1;
    placeholder?: string;
    name?: string;
    onSelect?: (iso: string) => void;
  }

  let {
    label,
    value = $bindable(''),
    min,
    max,
    weekStartsOn = 1,
    placeholder = 'YYYY-MM-DD',
    name,
    onSelect
  }: Props = $props();

  function normalise(candidate?: string): string | undefined {
    const parsed = candidate ? parseIsoDate(candidate) : null;
    return parsed ? toIsoDate(parsed.year, parsed.month, parsed.day) : undefined;
  }

  const minIso = $derived(normalise(min));
  const maxIso = $derived(normalise(max));
  const calendarLabel = $derived(`${label} calendar`);

  let text = $state(value);
  let error = $state('');
  let open = $state(false);
  let root: HTMLDivElement;

  // A controlled parent can set value after mount. Follow it, but leave the
  // field alone while the user is mid-edit with an unparseable string.
  $effect(() => {
    const next = value;
    if (untrack(() => text) !== next) text = next;
  });

  // When the popover opens, move focus into the grid so keyboard users land on
  // the current day instead of the trigger.
  $effect(() => {
    if (!open) return;
    void tick().then(() => {
      root?.querySelector<HTMLButtonElement>('.fw-calendar__day[tabindex="0"]')?.focus();
    });
  });

  function validate(candidate: string, showError: boolean): boolean {
    const trimmed = candidate.trim();

    if (trimmed === '') {
      error = '';
      value = '';
      return true;
    }

    const parsed = parseIsoDate(trimmed);
    if (!parsed) {
      if (showError) error = 'Enter a date as YYYY-MM-DD.';
      return false;
    }

    const iso = toIsoDate(parsed.year, parsed.month, parsed.day);
    if (
      (minIso && compareIsoDates(iso, minIso) < 0) ||
      (maxIso && compareIsoDates(iso, maxIso) > 0)
    ) {
      if (showError) error = 'Choose a date within the allowed range.';
      return false;
    }

    error = '';
    if (value !== iso) {
      value = iso;
      onSelect?.(iso);
    }
    return true;
  }

  function onInput(event: Event) {
    text = (event.target as HTMLInputElement).value;
    validate(text, false);
  }

  function onBlur() {
    validate(text, true);
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    validate(text, true);
  }

  function pick(iso: string) {
    text = iso;
    error = '';
    value = iso;
    onSelect?.(iso);
    void returnToInput();
  }

  function onContentKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    void returnToInput();
  }

  async function returnToInput() {
    open = false;
    await tick();
    root?.querySelector<HTMLInputElement>('input')?.focus();
  }
</script>

<div class="fw-datepicker" bind:this={root}>
  <div class="fw-datepicker__row">
    <div class="fw-datepicker__field">
      <Input
        {label}
        value={text}
        {name}
        {placeholder}
        error={error || undefined}
        autocomplete="off"
        oninput={onInput}
        onblur={onBlur}
        onkeydown={onKeydown}
      />
    </div>
    <Popover label="Choose date" contentLabel={calendarLabel} bind:open>
      <div role="presentation" onkeydown={onContentKeydown}>
        <Calendar
          label={calendarLabel}
          {value}
          {min}
          {max}
          {weekStartsOn}
          onSelect={pick}
        />
      </div>
    </Popover>
  </div>
</div>

<style>
  .fw-datepicker {
    display: grid;
    gap: var(--fw-space-2);
    inline-size: min(100%, 22rem);
    font-family: var(--fw-font-body);
  }

  .fw-datepicker__row {
    position: relative;
    display: flex;
    gap: var(--fw-space-2);
    align-items: end;
  }

  /* Anchor the calendar to the field row, not the trigger button. */
  .fw-datepicker__row :global(.fw-popover) {
    position: static;
  }

  .fw-datepicker__field {
    flex: 1 1 auto;
    min-inline-size: 0;
  }
</style>

<script lang="ts">
  interface Props {
    id?: string;
    label: string;
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    hint?: string;
    error?: string;
    disabled?: boolean;
    name?: string;
    oninput?: (event: Event) => void;
    onchange?: (event: Event) => void;
    [key: string]: unknown;
  }

  let {
    id,
    label,
    value = $bindable(0),
    min = -Infinity,
    max = Infinity,
    step = 1,
    hint,
    error,
    disabled = false,
    name,
    oninput,
    onchange,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const inputId = $derived(id ?? `${uid}-number`);
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;
  const describedBy = $derived(
    [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined
  );

  const canDecrease = $derived(!disabled && value > min);
  const canIncrease = $derived(!disabled && value < max);

  function clamp(next: number) {
    if (Number.isNaN(next)) return min === -Infinity ? 0 : min;
    return Math.min(max, Math.max(min, next));
  }

  function stepBy(direction: -1 | 1) {
    if (disabled) return;
    // A toFixed round trip avoids 0.1 + 0.2 style drift in fractional steps.
    value = clamp(Number((value + direction * step).toFixed(10)));
  }

  function handleChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    value = clamp(input.valueAsNumber);
    if (input.value !== String(value)) input.value = String(value);
    onchange?.(event);
  }
</script>

<div class="fw-number" class:fw-number--error={Boolean(error)}>
  <label class="fw-number__label" for={inputId}>{label}</label>
  <div class="fw-number__row">
    <button
      type="button"
      class="fw-number__step"
      aria-label={`Decrease ${label}`}
      disabled={!canDecrease}
      onclick={() => stepBy(-1)}
    >
      <span aria-hidden="true">−</span>
    </button>
    <input
      id={inputId}
      class="fw-number__control"
      type="number"
      {name}
      min={Number.isFinite(min) ? min : undefined}
      max={Number.isFinite(max) ? max : undefined}
      {step}
      {disabled}
      bind:value
      {oninput}
      onchange={handleChange}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy}
      {...rest}
    />
    <button
      type="button"
      class="fw-number__step"
      aria-label={`Increase ${label}`}
      disabled={!canIncrease}
      onclick={() => stepBy(1)}
    >
      <span aria-hidden="true">+</span>
    </button>
  </div>
  {#if hint}<p class="fw-number__hint" id={hintId}>{hint}</p>{/if}
  {#if error}<p class="fw-number__error" id={errorId}>{error}</p>{/if}
</div>

<style>
  .fw-number {
    display: grid;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
  }

  .fw-number__label {
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-number__row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
  }

  .fw-number__control {
    min-width: 0;
    padding: var(--fw-space-3);
    border: 1px solid var(--fw-border-strong);
    border-right: 0;
    border-left: 0;
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-input);
    line-height: var(--fw-line-height-input);
    text-align: center;
    appearance: textfield;
  }

  .fw-number__control::-webkit-inner-spin-button,
  .fw-number__control::-webkit-outer-spin-button {
    margin: 0;
    appearance: none;
  }

  .fw-number__control:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
    border-color: var(--fw-accent);
  }

  .fw-number__control:disabled {
    background: var(--fw-sunken);
    color: var(--fw-text-muted);
    cursor: default;
  }

  .fw-number__step {
    display: inline-grid;
    place-content: center;
    width: var(--fw-space-7);
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xs);
    line-height: 1;
    cursor: pointer;
  }

  .fw-number__step:first-child {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }

  .fw-number__step:last-child {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }

  .fw-number__step:hover:not(:disabled) {
    background: var(--fw-sunken);
  }

  .fw-number__step:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-number__step:disabled {
    background: var(--fw-sunken);
    color: var(--fw-text-muted);
    cursor: default;
  }

  .fw-number--error .fw-number__label,
  .fw-number__error {
    color: var(--fw-danger);
  }

  .fw-number--error .fw-number__control,
  .fw-number--error .fw-number__step {
    border-color: var(--fw-danger);
  }

  .fw-number__hint,
  .fw-number__error {
    margin: 0;
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .fw-number__hint {
    color: var(--fw-text-muted);
  }
</style>

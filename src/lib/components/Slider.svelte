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
    showValue?: boolean;
    formatValue?: (value: number) => string;
    oninput?: (event: Event) => void;
    [key: string]: unknown;
  }

  let {
    id,
    label,
    value = $bindable(0),
    min = 0,
    max = 100,
    step = 1,
    hint,
    error,
    disabled = false,
    showValue = false,
    formatValue,
    oninput,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const inputId = $derived(id ?? `${uid}-slider`);
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;
  const describedBy = $derived(
    [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined
  );
  const readout = $derived(formatValue ? formatValue(value) : String(value));
  const progress = $derived(max === min ? 0 : ((value - min) / (max - min)) * 100);
</script>

<div class="fw-slider" class:fw-slider--error={Boolean(error)}>
  <div class="fw-slider__head">
    <label class="fw-slider__label" for={inputId}>{label}</label>
    {#if showValue}
      <span class="fw-slider__value" aria-hidden="true">{readout}</span>
    {/if}
  </div>
  <input
    id={inputId}
    class="fw-slider__control"
    type="range"
    {min}
    {max}
    {step}
    {disabled}
    bind:value
    {oninput}
    style:--fw-slider-progress="{progress}%"
    aria-invalid={error ? true : undefined}
    aria-describedby={describedBy}
    {...rest}
  />
  {#if hint}<p class="fw-slider__hint" id={hintId}>{hint}</p>{/if}
  {#if error}<p class="fw-slider__error" id={errorId}>{error}</p>{/if}
</div>

<style>
  .fw-slider {
    display: grid;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
  }

  .fw-slider__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--fw-space-3);
  }

  .fw-slider__label {
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-slider__value {
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .fw-slider__control {
    width: 100%;
    height: var(--fw-space-6);
    margin: 0;
    padding: 0;
    background: transparent;
    appearance: none;
    cursor: pointer;
  }

  .fw-slider__control::-webkit-slider-runnable-track {
    height: var(--fw-space-1);
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: linear-gradient(
      to right,
      var(--fw-accent) 0 var(--fw-slider-progress),
      var(--fw-sunken) var(--fw-slider-progress) 100%
    );
  }

  .fw-slider__control::-moz-range-track {
    height: var(--fw-space-1);
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-sunken);
  }

  .fw-slider__control::-moz-range-progress {
    height: var(--fw-space-1);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-accent);
  }

  .fw-slider__control::-webkit-slider-thumb {
    width: var(--fw-space-4);
    height: var(--fw-space-4);
    margin-top: calc(var(--fw-space-1) * -0.5 - 1px);
    border: 1px solid var(--fw-accent);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    appearance: none;
    transition: background var(--fw-motion-fast) var(--fw-motion-ease);
  }

  .fw-slider__control::-moz-range-thumb {
    width: var(--fw-space-4);
    height: var(--fw-space-4);
    border: 1px solid var(--fw-accent);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    transition: background var(--fw-motion-fast) var(--fw-motion-ease);
  }

  .fw-slider__control:hover::-webkit-slider-thumb,
  .fw-slider__control:hover::-moz-range-thumb {
    background: var(--fw-accent);
  }

  .fw-slider__control:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-slider__control:disabled {
    cursor: default;
  }

  .fw-slider__control:disabled::-webkit-slider-thumb {
    border-color: var(--fw-border);
    background: var(--fw-sunken);
  }

  .fw-slider__control:disabled::-moz-range-thumb {
    border-color: var(--fw-border);
    background: var(--fw-sunken);
  }

  .fw-slider--error .fw-slider__label,
  .fw-slider__error {
    color: var(--fw-danger);
  }

  .fw-slider__hint,
  .fw-slider__error {
    margin: 0;
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .fw-slider__hint {
    color: var(--fw-text-muted);
  }
</style>

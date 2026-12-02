<script lang="ts">
  interface Props {
    label: string;
    value: number;
    min?: number;
    max?: number;
    low?: number;
    high?: number;
    optimum?: number;
    valueText?: string;
  }

  let {
    label,
    value,
    min = 0,
    max = 100,
    low,
    high,
    optimum,
    valueText
  }: Props = $props();

  const safeMax = $derived(max > min ? max : min + 1);

  function clampNumber(next: number, lo: number, hi: number) {
    return Math.min(hi, Math.max(lo, next));
  }

  const lowBound = $derived(clampNumber(low ?? min, min, safeMax));
  const highBound = $derived(clampNumber(high ?? safeMax, min, safeMax));
  const safeLow = $derived(Math.min(lowBound, highBound));
  const safeHigh = $derived(Math.max(lowBound, highBound));
  const optimumValue = $derived(
    clampNumber(optimum ?? (min + safeMax) / 2, min, safeMax)
  );
  const clamped = $derived(clampNumber(value, min, safeMax));
  const percent = $derived(((clamped - min) / (safeMax - min)) * 100);

  // The HTML gauge rule: the value is good when it and the optimum sit in the
  // same band, bad when it leaves the low/high band, and mid otherwise.
  const state = $derived.by(() => {
    if (clamped < safeLow && optimumValue < safeLow) return 'good';
    if (clamped > safeHigh && optimumValue > safeHigh) return 'good';
    if (
      clamped >= safeLow &&
      clamped <= safeHigh &&
      optimumValue >= safeLow &&
      optimumValue <= safeHigh
    ) {
      return 'good';
    }
    if (clamped < safeLow || clamped > safeHigh) return 'bad';
    return 'mid';
  });
</script>

<div
  class="fw-meter"
  role="meter"
  aria-label={label}
  aria-valuemin={min}
  aria-valuemax={safeMax}
  aria-valuenow={clamped}
  aria-valuetext={valueText}
>
  <span class="fw-meter__fill" data-state={state} style:width={`${percent}%`}></span>
</div>

<style>
  .fw-meter {
    width: 100%;
    height: var(--fw-space-2);
    overflow: hidden;
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-pill);
    background: var(--fw-sunken);
  }

  .fw-meter__fill {
    display: block;
    height: 100%;
    border-radius: inherit;
    transition: none;
  }

  .fw-meter__fill[data-state='good'] {
    background: var(--fw-success);
  }

  .fw-meter__fill[data-state='mid'] {
    background: var(--fw-warning);
  }

  .fw-meter__fill[data-state='bad'] {
    background: var(--fw-danger);
  }
</style>

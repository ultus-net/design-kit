<script lang="ts">
  interface Datum {
    label: string;
    value: number;
  }

  interface Props {
    data: Datum[];
    label: string;
    max?: number;
    format?: (value: number) => string;
  }

  let { data, label, max, format = (value: number) => String(value) }: Props = $props();

  const ceiling = $derived.by(() => {
    if (max !== undefined && Number.isFinite(max) && max > 0) return max;
    const positive = data
      .map((item) => item.value)
      .filter((value) => Number.isFinite(value) && value > 0);
    return positive.length > 0 ? Math.max(...positive) : 0;
  });

  function widthFor(value: number): string {
    if (ceiling === 0 || !Number.isFinite(value) || value <= 0) return '0%';
    return `${Math.min(100, (value / ceiling) * 100)}%`;
  }
</script>

<div class="fw-bar-chart" role="group" aria-label={label}>
  {#each data as item, index (index)}
    <div class="fw-bar-chart__row">
      <span class="fw-bar-chart__label">{item.label}</span>
      <span class="fw-bar-chart__track" aria-hidden="true">
        <span class="fw-bar-chart__bar" style:width={widthFor(item.value)}></span>
      </span>
      <span class="fw-bar-chart__value">{format(item.value)}</span>
    </div>
  {/each}
</div>

<style>
  .fw-bar-chart {
    display: grid;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
  }

  .fw-bar-chart__row {
    display: grid;
    grid-template-columns: minmax(4rem, auto) 1fr auto;
    align-items: center;
    gap: var(--fw-space-3);
  }

  .fw-bar-chart__label,
  .fw-bar-chart__value {
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-bar-chart__value {
    color: var(--fw-text-muted);
    font-variant-numeric: tabular-nums;
  }

  .fw-bar-chart__track {
    display: block;
    overflow: hidden;
    height: var(--fw-space-2);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-sunken);
  }

  .fw-bar-chart__bar {
    display: block;
    height: 100%;
    border-radius: var(--fw-radius-sm);
    background: var(--fw-accent);
  }
</style>

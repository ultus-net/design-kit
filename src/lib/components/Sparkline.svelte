<script lang="ts">
  type Tone = 'accent' | 'success' | 'warning' | 'danger';

  interface Props {
    values: number[];
    label: string;
    width?: number;
    height?: number;
    tone?: Tone;
  }

  let { values, label, width = 120, height = 32, tone = 'accent' }: Props = $props();

  const round = (value: number) => Math.round(value * 1000) / 1000;

  const points = $derived.by(() => {
    const finite = values.filter((value) => Number.isFinite(value));
    const mid = round(height / 2);
    if (finite.length < 2) return `0,${mid} ${width},${mid}`;

    const min = Math.min(...finite);
    const max = Math.max(...finite);
    const span = max - min || 1;
    return finite
      .map((value, index) => {
        const x = round((index / (finite.length - 1)) * width);
        const y = round(height - ((value - min) / span) * height);
        return `${x},${y}`;
      })
      .join(' ');
  });
</script>

<svg
  class="fw-sparkline fw-sparkline--{tone}"
  viewBox={`0 0 ${width} ${height}`}
  role="img"
  aria-label={label}
  preserveAspectRatio="none"
>
  <polyline points={points} fill="none" vector-effect="non-scaling-stroke" />
</svg>

<style>
  .fw-sparkline {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .fw-sparkline polyline {
    stroke: var(--fw-accent);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .fw-sparkline--success polyline {
    stroke: var(--fw-success);
  }

  .fw-sparkline--warning polyline {
    stroke: var(--fw-warning);
  }

  .fw-sparkline--danger polyline {
    stroke: var(--fw-danger);
  }
</style>

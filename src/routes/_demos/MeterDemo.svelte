<script lang="ts">
  import Meter from '$lib/components/Meter.svelte';
</script>

<div class="demo-stack">
  <Meter label="Battery" value={82} low={20} high={60} optimum={100} valueText="82 percent" />
  <Meter
    label="Temperature"
    value={40}
    low={20}
    high={60}
    optimum={40}
    valueText="40 degrees"
  />
  <Meter label="Latency" value={84} low={20} high={60} optimum={0} valueText="84 milliseconds" />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-4);
    max-width: 320px;
  }
</style>

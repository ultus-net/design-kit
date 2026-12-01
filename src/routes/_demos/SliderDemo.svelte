<script lang="ts">
  import Slider from '$lib/components/Slider.svelte';

  let weight = $state(60);
  let threshold = $state(3);
</script>

<div class="demo-stack">
  <Slider
    label="Signal weight"
    bind:value={weight}
    min={0}
    max={100}
    step={5}
    showValue
    formatValue={(value) => `${value}%`}
    hint="How much accent the surface carries."
  />
  <Slider
    label="Failure threshold"
    bind:value={threshold}
    min={1}
    max={10}
    showValue
    hint="Runs that may fail before the alert fires."
  />
  <Slider label="Locked density" value={50} disabled showValue hint="Set by the workspace." />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-5);
    max-width: 28rem;
  }
</style>

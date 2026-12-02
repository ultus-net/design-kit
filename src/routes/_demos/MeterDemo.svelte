<script lang="ts">
  import Meter from '$lib/components/Meter.svelte';
</script>

<div class="demo-stack">
  <Meter label="System disk" value={18} low={20} high={80} optimum={0} valueText="18 percent used" />
  <Meter label="Data disk" value={52} low={20} high={80} optimum={0} valueText="52 percent used" />
  <Meter label="Scratch disk" value={93} low={20} high={80} optimum={0} valueText="93 percent used" />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-4);
    max-width: 320px;
  }
</style>

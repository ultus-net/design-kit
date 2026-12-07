<script lang="ts">
  import Sparkline from '$lib/components/Sparkline.svelte';
</script>

<div class="demo-stack">
  <Sparkline values={[4, 6, 5, 9, 8, 12, 11, 15]} label="Orders, last eight weeks" />
  <Sparkline values={[92, 94, 93, 96, 95, 97]} label="Pick rate, last six days" tone="success" />
  <Sparkline
    values={[3, 5, 4, 8, 6, 9, 14, 11]}
    label="Failed lines, last eight weeks"
    tone="danger"
  />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-4);
    max-width: 320px;
  }
</style>

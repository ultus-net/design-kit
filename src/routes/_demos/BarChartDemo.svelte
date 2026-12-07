<script lang="ts">
  import BarChart from '$lib/components/BarChart.svelte';

  const channels = [
    { label: 'Direct', value: 48 },
    { label: 'Marketplace', value: 27 },
    { label: 'Partner', value: 15 },
    { label: 'Referral', value: 10 }
  ];
</script>

<div class="demo-stack">
  <BarChart data={channels} label="Orders by channel" format={(value) => `${value}%`} />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-4);
    max-width: 320px;
  }
</style>

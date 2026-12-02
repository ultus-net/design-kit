<script lang="ts">
  import DescriptionList from '$lib/components/DescriptionList.svelte';

  const order = [
    { term: 'Order', description: '10428' },
    { term: 'Status', description: 'Held for review' },
    { term: 'Placed', description: '2 December 2026, 10:42' },
    { term: 'Carrier', description: 'Northwind Freight' },
    { term: 'Total', description: '$1,284.50' }
  ];

  const compact = [
    { term: 'Profile', description: 'prism' },
    { term: 'Mode', description: 'dark' },
    { term: 'Corners', description: 'soft' }
  ];
</script>

<div class="demo-stack">
  <DescriptionList items={order} />
  <DescriptionList items={compact} layout="inline" />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-6);
    max-width: 38rem;
  }
</style>

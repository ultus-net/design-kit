<script lang="ts">
  import SearchField from '$lib/components/SearchField.svelte';

  const orders = [
    'Order #1001 Acme Electric',
    'Order #1002 Wilson Systems',
    'Order #1003 Stark Industries',
    'Order #1004 Wayne Enterprises',
    'Order #1005 Cyberdyne Systems'
  ];

  let query = $state('');
  const matches = $derived(
    orders.filter((order) => order.toLowerCase().includes(query.toLowerCase()))
  );
</script>

<div class="demo">
  <SearchField
    label="Find orders"
    hint="Filter by account or order number."
    bind:value={query}
  />
  <p class="note">
    {query ? `${matches.length} matching orders` : 'No query yet'}
    {#if query && matches.length > 0}
      — {matches[0]}
    {/if}
  </p>
</div>

<style>
  .demo {
    display: grid;
    gap: var(--fw-space-2);
    max-width: 30rem;
  }

  .note {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

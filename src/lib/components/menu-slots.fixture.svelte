<script lang="ts">
  import Menu from './Menu.svelte';

  const items = [
    { id: 'alpha', label: 'Alpha' },
    { id: 'beta', label: 'Beta' }
  ];
</script>

<Menu label="Account" {items}>
  {#snippet trigger()}
    <span data-testid="trigger-slot">Signed in</span>
  {/snippet}

  {#snippet header()}
    <p data-testid="header-slot">Ada Lovelace</p>
  {/snippet}
</Menu>

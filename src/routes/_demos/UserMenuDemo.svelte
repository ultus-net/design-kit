<script lang="ts">
  import UserMenu from '$lib/components/UserMenu.svelte';

  interface Item {
    id: string;
    label: string;
  }

  const accountItems: Item[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'settings', label: 'Settings' },
    { id: 'signout', label: 'Sign out' }
  ];

  let selection = $state('');
</script>

<div class="demo-stack">
  <div class="account-container">
    <UserMenu
      name="Ada Lovelace"
      email="ada@example.com"
      avatar={{ src: '/favicon.svg', alt: 'Ada Lovelace' }}
      items={accountItems}
      onSelect={(id) => (selection = `Account: ${id}`)}
    />
    {#if selection}
      <span class="selection">{selection}</span>
    {/if}
  </div>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-5);
  }

  .account-container {
    display: grid;
    gap: var(--fw-space-3);
  }

  .selection {
    font-size: var(--fw-font-size-body-xs);
    color: var(--fw-text-muted);
  }
</style>

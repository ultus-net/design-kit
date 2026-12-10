<script lang="ts">
  import Avatar from './Avatar.svelte';
  import Menu from './Menu.svelte';

  interface Item {
    id: string;
    label: string;
  }

  interface Props {
    name: string;
    email: string;
    avatar?: { src: string; alt: string };
    items: Item[];
    onSelect?: (id: string) => void;
  }

  let { name, email, avatar, items, onSelect }: Props = $props();
</script>

<Menu label={name} {items} {onSelect}>
  {#snippet trigger()}
    <span class="fw-user-menu__identity">
      <span class="fw-user-menu__avatar" aria-hidden="true">
        {#if avatar}
          <Avatar {name} src={avatar.src} alt={avatar.alt} size="sm" />
        {:else}
          <Avatar {name} size="sm" />
        {/if}
      </span>
      <span class="fw-user-menu__name">{name}</span>
    </span>
  {/snippet}

  {#snippet header()}
    <div class="fw-user-menu__header">
      <span class="fw-user-menu__header-name">{name}</span>
      <span class="fw-user-menu__header-email">{email}</span>
    </div>
  {/snippet}
</Menu>

<style>
  .fw-user-menu__identity {
    display: flex;
    align-items: center;
    gap: var(--fw-space-2);
  }

  .fw-user-menu__header {
    display: grid;
    gap: var(--fw-space-1);
    padding: var(--fw-space-2) var(--fw-space-3);
    margin-block-end: var(--fw-space-1);
    border-block-end: 1px solid var(--fw-border);
  }

  .fw-user-menu__header-name {
    font-weight: var(--fw-weight-semibold);
  }

  .fw-user-menu__header-email {
    font-size: var(--fw-font-size-body-xxs);
    color: var(--fw-text-muted);
    overflow-wrap: anywhere;
  }
</style>

<script lang="ts">
  import Kbd from '$lib/components/Kbd.svelte';
  import CommandPalette, { type PaletteItem } from '$lib/components/CommandPalette.svelte';

  const items: PaletteItem[] = [
    { value: 'tag', label: 'Tag', group: 'Components' },
    { value: 'timeline', label: 'Timeline', group: 'Components' },
    { value: 'meter', label: 'Meter', group: 'Components' },
    { value: 'home', label: 'Home', group: 'Pages' },
    { value: 'guidelines', label: 'Guidelines', group: 'Pages' }
  ];

  let open = $state(false);
  let chosen = $state('');

  function onShortcut(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      open = true;
    }
  }

  function handleSelect(item: PaletteItem) {
    chosen = item.label;
    open = false;
  }
</script>

<svelte:window onkeydown={onShortcut} />

<div class="demo-stack">
  <p class="hint">
    Open the command palette with <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
  </p>
  <p class="hint">
    Search with <Kbd>/</Kbd> and submit with <Kbd>Enter</Kbd>
  </p>
  {#if chosen}<p class="chosen">Selected: {chosen}</p>{/if}
</div>

<CommandPalette
  id="kbd-demo"
  bind:open
  title="Jump to"
  label="Search components"
  {items}
  onselect={handleSelect}
  onclose={() => (open = false)}
/>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-3);
    max-width: 34rem;
  }

  .hint {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--fw-space-2);
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .chosen {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }
</style>

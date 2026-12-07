<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    label: string;
    children: Snippet;
  }

  let { label, children }: Props = $props();

  let root = $state<HTMLDivElement | null>(null);
  const itemSelector = 'button:not([disabled]), a[href], select:not([disabled])';

  function items(): HTMLElement[] {
    return root ? Array.from(root.querySelectorAll<HTMLElement>(itemSelector)) : [];
  }

  function syncTabStops() {
    items().forEach((item, index) => {
      item.tabIndex = index === 0 ? 0 : -1;
    });
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const all = items();
    const index = all.indexOf(event.target as HTMLElement);
    if (index === -1) return;

    const next = {
      ArrowRight: (index + 1) % all.length,
      ArrowLeft: (index - 1 + all.length) % all.length,
      Home: 0,
      End: all.length - 1
    }[event.key];

    if (next === undefined) return;
    event.preventDefault();
    all[next].focus();
  }

  $effect(() => {
    if (!root) return;

    syncTabStops();
    const observer = new MutationObserver(syncTabStops);
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributeFilter: ['disabled', 'href']
    });

    return () => observer.disconnect();
  });
</script>

<div
  class="fw-toolbar"
  role="toolbar"
  aria-label={label}
  aria-orientation="horizontal"
  tabindex="-1"
  bind:this={root}
  onkeydown={onKeydown}
>
  {@render children()}
</div>

<style>
  .fw-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
  }
</style>

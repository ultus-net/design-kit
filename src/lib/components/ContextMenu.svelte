<script lang="ts">
  import type { Snippet } from 'svelte';
  import { tick } from 'svelte';

  interface Item {
    id: string;
    label: string;
    disabled?: boolean;
  }

  interface Props {
    items: Item[];
    children: Snippet;
    label?: string;
    onSelect?: (id: string) => void;
  }

  let { items, children, label = 'Context menu region', onSelect }: Props = $props();

  const uid = $props.id();
  const menuId = `${uid}-menu`;

  let region = $state<HTMLDivElement>();
  let menu = $state<HTMLDivElement>();
  let open = $state(false);
  let x = $state(0);
  let y = $state(0);

  const enabled = $derived(items.filter((item) => !item.disabled));

  async function openAt(nextX: number, nextY: number) {
    x = nextX;
    y = nextY;
    open = true;
    await tick();
    clampToViewport();
    focusItem(enabled[0]?.id);
  }

  function clampToViewport() {
    const rect = menu?.getBoundingClientRect();
    if (!rect) return;

    const margin = 8;
    if (x + rect.width > window.innerWidth) x = Math.max(margin, window.innerWidth - rect.width - margin);
    if (y + rect.height > window.innerHeight) y = Math.max(margin, window.innerHeight - rect.height - margin);
  }

  function openAtPointer(event: MouseEvent) {
    event.preventDefault();
    openAt(event.clientX, event.clientY);
  }

  function openFromKeyboard() {
    const rect = region?.getBoundingClientRect();
    openAt(rect?.left ?? 0, rect?.bottom ?? 0);
  }

  function handleRegionKeydown(event: KeyboardEvent) {
    const isMenuKey = event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');
    if (!isMenuKey) return;
    event.preventDefault();
    openFromKeyboard();
  }

  function focusItem(id: string | undefined) {
    if (!id) return;
    const buttons = menu?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [];
    Array.from(buttons)
      .find((button) => button.dataset.id === id)
      ?.focus();
  }

  function move(step: 1 | -1) {
    const count = enabled.length;
    if (count === 0) return;

    const current = enabled.findIndex((item) => item.id === document.activeElement?.getAttribute('data-id'));
    const start = current === -1 ? (step === 1 ? -1 : 0) : current;
    focusItem(enabled[(start + step + count) % count].id);
  }

  function jump(to: 1 | -1) {
    if (enabled.length === 0) return;
    focusItem((to === 1 ? enabled[0] : enabled[enabled.length - 1]).id);
  }

  function closeAndFocus() {
    open = false;
    region?.focus();
  }

  function select(id: string) {
    onSelect?.(id);
    closeAndFocus();
  }

  function handleMenuKeydown(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        move(-1);
        break;
      case 'Home':
        event.preventDefault();
        jump(1);
        break;
      case 'End':
        event.preventDefault();
        jump(-1);
        break;
      case 'Escape':
        event.preventDefault();
        closeAndFocus();
        break;
      case 'Tab':
        open = false;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        {
          const id = document.activeElement?.getAttribute('data-id');
          if (id) select(id);
        }
        break;
      default:
        break;
    }
  }

  function handleWindowPointerDown(event: PointerEvent) {
    if (region?.contains(event.target as Node) || menu?.contains(event.target as Node)) return;
    open = false;
  }

  $effect(() => {
    if (!open) return;
    window.addEventListener('pointerdown', handleWindowPointerDown);
    return () => window.removeEventListener('pointerdown', handleWindowPointerDown);
  });
</script>

<div class="fw-context">
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (region must take focus so keyboard users can open the menu) -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions (the region opens the menu from a right-click or the context-menu key) -->
  <div
    class="fw-context__region"
    bind:this={region}
    tabindex="0"
    role="group"
    aria-label={label}
    oncontextmenu={openAtPointer}
    onkeydown={handleRegionKeydown}
  >
    {@render children()}
  </div>
</div>

{#if open}
  <div
    id={menuId}
    class="fw-context__menu"
    role="menu"
    tabindex="-1"
    style:left={`${x}px`}
    style:top={`${y}px`}
    bind:this={menu}
    onkeydown={handleMenuKeydown}
  >
    {#each items as item (item.id)}
      <button
        type="button"
        class="fw-context__item"
        role="menuitem"
        tabindex="-1"
        data-id={item.id}
        disabled={item.disabled}
        onclick={() => select(item.id)}
      >
        {item.label}
      </button>
    {/each}
  </div>
{/if}

<style>
  .fw-context {
    font-family: var(--fw-font-body);
  }

  .fw-context__region:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-context__menu {
    position: fixed;
    z-index: 30;
    display: grid;
    gap: var(--fw-space-1);
    min-width: 11rem;
    padding: var(--fw-space-1);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    box-shadow: 0 12px 24px rgb(0 0 0 / 0.16);
  }

  .fw-context__item {
    padding: var(--fw-space-2) var(--fw-space-3);
    border: 1px solid transparent;
    border-radius: var(--fw-radius-sm);
    background: transparent;
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
    text-align: left;
    cursor: pointer;
  }

  .fw-context__item:hover:not(:disabled) {
    background: var(--fw-sunken);
  }

  .fw-context__item:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: -2px;
    background: var(--fw-sunken);
  }

  .fw-context__item:disabled {
    color: var(--fw-text-muted);
    cursor: default;
  }
</style>

<script lang="ts">
  import type { Snippet } from 'svelte';

  type Placement = 'top' | 'bottom' | 'start' | 'end';

  interface Props {
    label: string;
    children: Snippet;
    open?: boolean;
    placement?: Placement;
    contentLabel?: string;
    disabled?: boolean;
  }

  let {
    label,
    children,
    open = $bindable(false),
    placement = 'bottom',
    contentLabel,
    disabled = false
  }: Props = $props();

  const uid = $props.id();
  const contentId = `${uid}-content`;

  let wrapper = $state<HTMLSpanElement>();
  let trigger = $state<HTMLButtonElement>();
  let content = $state<HTMLDivElement>();
  let resolved = $state<Placement>('bottom');

  function toggle() {
    if (disabled) return;
    open = !open;
  }

  function closeAndFocus() {
    open = false;
    trigger?.focus();
  }

  function measure() {
    const rect = content?.getBoundingClientRect();
    if (!rect) return;

    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    if (placement === 'bottom' && rect.bottom > viewportHeight) {
      resolved = 'top';
    } else if (placement === 'top' && rect.top < 0) {
      resolved = 'bottom';
    } else if (placement === 'end' && rect.right > viewportWidth) {
      resolved = 'start';
    } else if (placement === 'start' && rect.left < 0) {
      resolved = 'end';
    } else {
      resolved = placement;
    }
  }

  function handleWindowPointerDown(event: PointerEvent) {
    if (wrapper && !wrapper.contains(event.target as Node)) {
      open = false;
    }
  }

  function handleWindowKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    closeAndFocus();
  }

  $effect(() => {
    if (!open) return;

    resolved = placement;
    measure();

    window.addEventListener('pointerdown', handleWindowPointerDown);
    window.addEventListener('keydown', handleWindowKeydown);
    window.addEventListener('resize', measure);

    return () => {
      window.removeEventListener('pointerdown', handleWindowPointerDown);
      window.removeEventListener('keydown', handleWindowKeydown);
      window.removeEventListener('resize', measure);
    };
  });
</script>

<span class="fw-popover" bind:this={wrapper}>
  <button
    type="button"
    class="fw-popover__trigger"
    aria-haspopup="dialog"
    aria-expanded={open}
    aria-controls={open ? contentId : undefined}
    {disabled}
    onclick={toggle}
    bind:this={trigger}
  >
    {label}
  </button>
  {#if open}
    <div
      id={contentId}
      class="fw-popover__content"
      class:fw-popover__content--top={resolved === 'top'}
      class:fw-popover__content--start={resolved === 'start'}
      class:fw-popover__content--end={resolved === 'end'}
      role="dialog"
      aria-modal="false"
      aria-label={contentLabel ?? label}
      data-placement={resolved}
      tabindex="-1"
      bind:this={content}
    >
      {@render children()}
    </div>
  {/if}
</span>

<style>
  .fw-popover {
    position: relative;
    display: inline-block;
    font-family: var(--fw-font-body);
  }

  .fw-popover__trigger {
    padding: var(--fw-space-2) var(--fw-space-3);
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-medium);
    cursor: pointer;
  }

  .fw-popover__trigger:hover:not(:disabled) {
    background: var(--fw-sunken);
  }

  .fw-popover__trigger:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-popover__trigger:disabled {
    background: var(--fw-sunken);
    color: var(--fw-text-muted);
    cursor: default;
  }

  .fw-popover__content {
    position: absolute;
    z-index: 20;
    top: calc(100% + var(--fw-space-2));
    left: 50%;
    width: max-content;
    min-width: 14rem;
    max-width: min(24rem, calc(100vw - var(--fw-space-8)));
    padding: var(--fw-space-4);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    box-shadow: 0 12px 24px rgb(0 0 0 / 0.12);
    transform: translateX(-50%);
  }

  .fw-popover__content:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-popover__content--top {
    top: auto;
    bottom: calc(100% + var(--fw-space-2));
  }

  .fw-popover__content--start {
    top: 0;
    right: calc(100% + var(--fw-space-2));
    left: auto;
    transform: none;
  }

  .fw-popover__content--end {
    top: 0;
    left: calc(100% + var(--fw-space-2));
    transform: none;
  }
</style>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { resolvePlacement, type Placement } from './placement';

  interface Props {
    label: string;
    children: Snippet;
    placement?: Placement;
    openDelay?: number;
    closeDelay?: number;
  }

  let {
    label,
    children,
    placement = 'bottom',
    openDelay = 400,
    closeDelay = 150
  }: Props = $props();

  const uid = $props.id();
  const contentId = `${uid}-content`;

  let content = $state<HTMLDivElement>();
  let open = $state(false);
  let resolved = $state<Placement>('bottom');
  let timer: ReturnType<typeof setTimeout> | undefined;

  function clearTimer() {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  }

  // A hover shorter than the open delay must cancel the pending open, so every
  // request clears the timer before deciding the next state.
  function requestOpen() {
    clearTimer();
    if (open) return;
    timer = setTimeout(() => {
      timer = undefined;
      open = true;
    }, openDelay);
  }

  function requestClose() {
    clearTimer();
    if (!open) return;
    timer = setTimeout(() => {
      timer = undefined;
      open = false;
    }, closeDelay);
  }

  function closeNow() {
    clearTimer();
    open = false;
  }

  function measure() {
    const rect = content?.getBoundingClientRect();
    if (!rect) return;

    resolved = resolvePlacement(placement, rect, {
      width: window.innerWidth,
      height: window.innerHeight
    });
  }

  function handleWindowKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open) return;
    event.preventDefault();
    closeNow();
  }

  $effect(() => {
    if (!open) return;

    resolved = placement;
    measure();

    window.addEventListener('keydown', handleWindowKeydown);
    window.addEventListener('resize', measure);

    return () => {
      window.removeEventListener('keydown', handleWindowKeydown);
      window.removeEventListener('resize', measure);
    };
  });

  $effect(() => () => clearTimer());
</script>

<span class="fw-hovercard">
  <button
    type="button"
    class="fw-hovercard__trigger"
    aria-describedby={open ? contentId : undefined}
    onpointerenter={requestOpen}
    onpointerleave={requestClose}
    onfocus={requestOpen}
    onblur={requestClose}
  >
    {label}
  </button>
  {#if open}
    <div
      id={contentId}
      class="fw-hovercard__content"
      class:fw-hovercard__content--top={resolved === 'top'}
      class:fw-hovercard__content--start={resolved === 'start'}
      class:fw-hovercard__content--end={resolved === 'end'}
      role="tooltip"
      data-placement={resolved}
      bind:this={content}
    >
      {@render children()}
    </div>
  {/if}
</span>

<style>
  .fw-hovercard {
    position: relative;
    display: inline-block;
    font-family: var(--fw-font-body);
  }

  .fw-hovercard__trigger {
    padding: 0;
    border: 0;
    border-bottom: 1px dotted var(--fw-border-strong);
    background: transparent;
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: inherit;
    line-height: inherit;
    cursor: help;
  }

  .fw-hovercard__trigger:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-hovercard__content {
    position: absolute;
    z-index: 20;
    top: calc(100% + var(--fw-space-2));
    left: 50%;
    width: max-content;
    min-width: 12rem;
    max-width: min(22rem, calc(100vw - var(--fw-space-8)));
    padding: var(--fw-space-3) var(--fw-space-4);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    box-shadow: 0 12px 24px rgb(0 0 0 / 0.12);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
    transform: translateX(-50%);
    pointer-events: none;
  }

  .fw-hovercard__content--top {
    top: auto;
    bottom: calc(100% + var(--fw-space-2));
  }

  .fw-hovercard__content--start {
    top: 0;
    right: calc(100% + var(--fw-space-2));
    left: auto;
    transform: none;
  }

  .fw-hovercard__content--end {
    top: 0;
    left: calc(100% + var(--fw-space-2));
    transform: none;
  }
</style>

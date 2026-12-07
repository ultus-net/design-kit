<script lang="ts">
  import { tick } from 'svelte';
  import type { Snippet } from 'svelte';
  import Button from './Button.svelte';

  interface Props {
    sidebarLabel: string;
    listLabel: string;
    detailLabel: string;
    sidebar: Snippet;
    list: Snippet;
    detail: Snippet;
    showDetail?: boolean;
    onback?: () => void;
  }

  let {
    sidebarLabel,
    listLabel,
    detailLabel,
    sidebar,
    list,
    detail,
    showDetail = $bindable(false),
    onback
  }: Props = $props();

  let narrow = $state(false);
  let listRegion = $state<HTMLElement>();
  let detailRegion = $state<HTMLElement>();
  let detailWasOpen = false;

  $effect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(max-width: 767px)');
    narrow = query.matches;
    const update = (event: MediaQueryListEvent) => {
      narrow = event.matches;
    };
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  });

  // Move focus with the region: into the detail when it opens, back to the list
  // when it closes. Above the breakpoint every region stays visible, so focus
  // does not move.
  $effect(() => {
    const open = showDetail;
    const isNarrow = narrow;
    if (!isNarrow) {
      detailWasOpen = open;
      return;
    }
    if (open === detailWasOpen) return;
    detailWasOpen = open;
    void (async () => {
      await tick();
      (open ? detailRegion : listRegion)?.focus();
    })();
  });
</script>

<div class="fw-split" class:fw-split--narrow={narrow}>
  {#if !narrow}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (scroll container must take focus for keyboard scrolling) -->
    <div class="fw-split__pane" role="region" aria-label={sidebarLabel} tabindex="0">
      {@render sidebar()}
    </div>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (scroll container must take focus for keyboard scrolling) -->
    <div
      class="fw-split__pane"
      role="region"
      aria-label={listLabel}
      tabindex="0"
      bind:this={listRegion}
    >
      {@render list()}
    </div>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (scroll container must take focus for keyboard scrolling) -->
    <div
      class="fw-split__pane"
      role="region"
      aria-label={detailLabel}
      tabindex="0"
      bind:this={detailRegion}
    >
      {@render detail()}
    </div>
  {:else if showDetail}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (scroll container must take focus for keyboard scrolling) -->
    <div
      class="fw-split__pane"
      role="region"
      aria-label={detailLabel}
      tabindex="0"
      bind:this={detailRegion}
    >
      <div class="fw-split__back">
        <Button variant="secondary" size="sm" onclick={() => onback?.()}>Back to list</Button>
      </div>
      {@render detail()}
    </div>
  {:else}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (scroll container must take focus for keyboard scrolling) -->
    <div
      class="fw-split__pane"
      role="region"
      aria-label={listLabel}
      tabindex="0"
      bind:this={listRegion}
    >
      {@render list()}
    </div>
  {/if}
</div>

<style>
  .fw-split {
    display: grid;
    grid-template-columns: minmax(0, 14rem) minmax(0, 20rem) minmax(0, 1fr);
    gap: var(--fw-space-3);
    block-size: 100%;
    min-block-size: 0;
    font-family: var(--fw-font-body);
  }

  .fw-split--narrow {
    grid-template-columns: minmax(0, 1fr);
  }

  .fw-split__pane {
    min-inline-size: 0;
    overflow: auto;
    padding: var(--fw-space-4);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    scrollbar-width: thin;
    scrollbar-color: var(--fw-border-strong) transparent;
  }

  .fw-split__pane:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-split__pane::-webkit-scrollbar {
    width: var(--fw-space-2);
    height: var(--fw-space-2);
  }

  .fw-split__pane::-webkit-scrollbar-track {
    background: transparent;
  }

  .fw-split__pane::-webkit-scrollbar-thumb {
    border-radius: var(--fw-radius-sm);
    background: var(--fw-border-strong);
  }

  .fw-split__back {
    margin-block-end: var(--fw-space-3);
  }

  @media (max-width: 767px) {
    .fw-split {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>

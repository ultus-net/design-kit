<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    label: string;
    children: Snippet;
    maxHeight?: string;
  }

  let { label, children, maxHeight }: Props = $props();
</script>

<div class="fw-scrollarea">
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (scroll container must take focus for keyboard scrolling) -->
  <div
    class="fw-scrollarea__viewport"
    role="region"
    aria-label={label}
    tabindex="0"
    style:max-height={maxHeight}
  >
    {@render children()}
  </div>
</div>

<style>
  .fw-scrollarea {
    font-family: var(--fw-font-body);
  }

  .fw-scrollarea__viewport {
    overflow: auto;
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-sm);
    scrollbar-width: thin;
    scrollbar-color: var(--fw-border-strong) transparent;
  }

  .fw-scrollarea__viewport:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-scrollarea__viewport::-webkit-scrollbar {
    width: var(--fw-space-2);
    height: var(--fw-space-2);
  }

  .fw-scrollarea__viewport::-webkit-scrollbar-track {
    background: transparent;
  }

  .fw-scrollarea__viewport::-webkit-scrollbar-thumb {
    border-radius: var(--fw-radius-sm);
    background: var(--fw-border-strong);
  }
</style>

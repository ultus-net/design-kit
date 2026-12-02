<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();
</script>

<kbd class="fw-kbd">{@render children()}</kbd>

<style>
  .fw-kbd {
    display: inline-block;
    padding: 1px var(--fw-space-2);
    border: 1px solid var(--fw-border-strong);
    border-bottom-width: 2px;
    border-radius: var(--fw-radius-sm);
    background: var(--fw-sunken);
    color: var(--fw-text);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
    white-space: nowrap;
  }
</style>

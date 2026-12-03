<script lang="ts">
  import { page } from '$app/state';
  import type { Snippet } from 'svelte';

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();

  // The gallery keeps the docs rail and needs no back link. A scene renders
  // bare, so it carries a fixed way back to the gallery.
  const isScene = $derived(page.url.pathname.startsWith('/examples/'));
</script>

{@render children()}

{#if isScene}
  <a class="examples-back" href="/examples">All examples</a>
{/if}

<style>
  .examples-back {
    position: fixed;
    inset-block-end: var(--fw-space-4);
    inset-inline-start: var(--fw-space-4);
    z-index: 10;
    padding: var(--fw-space-2) var(--fw-space-3);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    font-weight: var(--fw-weight-semibold);
    letter-spacing: var(--fw-tracking-caps);
    text-decoration: none;
    text-transform: uppercase;
  }

  .examples-back:hover {
    border-color: var(--fw-accent);
    color: var(--fw-accent);
  }
</style>

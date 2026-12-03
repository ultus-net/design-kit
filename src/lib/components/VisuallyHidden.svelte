<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    tag?: 'span' | 'div';
    children: Snippet;
  }

  let { tag = 'span', children }: Props = $props();
</script>

<svelte:element this={tag} class="fw-visually-hidden">{@render children()}</svelte:element>

<style>
  .fw-visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>

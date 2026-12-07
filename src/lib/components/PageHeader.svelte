<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    eyebrow?: string;
    title: string;
    lede: string;
    level?: 1 | 2 | 3;
    actions?: Snippet;
  }

  let { eyebrow = 'Brand kit', title, lede, level = 1, actions }: Props = $props();
</script>

<header class="page-head">
  <p class="eyebrow">{eyebrow}</p>
  <svelte:element this={`h${level}`} class="page-title">{title}</svelte:element>
  <p class="lede">{lede}</p>
  {#if actions}<div class="page-head__actions">{@render actions()}</div>{/if}
</header>

<style>
  .page-title {
    font-size: var(--fw-font-size-display-1);
    line-height: var(--fw-line-height-display-1);
  }

  .page-head__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--fw-space-2);
    margin-block-start: var(--fw-space-3);
  }

  @media (max-width: 420px) {
    .page-title {
      font-size: var(--fw-font-size-display-2);
      line-height: var(--fw-line-height-display-2);
    }
  }
</style>

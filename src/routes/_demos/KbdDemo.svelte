<script lang="ts">
  import Kbd from '$lib/components/Kbd.svelte';
</script>

<div class="demo-stack">
  <p class="hint">
    Open the command palette with <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>
  </p>
  <p class="hint">
    Search with <Kbd>/</Kbd> and submit with <Kbd>Enter</Kbd>
  </p>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-3);
    max-width: 34rem;
  }

  .hint {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--fw-space-2);
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }
</style>

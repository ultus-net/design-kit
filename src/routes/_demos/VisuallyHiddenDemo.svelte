<script lang="ts">
  import VisuallyHidden from '$lib/components/VisuallyHidden.svelte';
</script>

<div class="demo-stack">
  <p class="demo-line">
    This sentence carries a
    <VisuallyHidden>screen reader only</VisuallyHidden>
    note that is invisible but announced.
  </p>
  <p class="demo-line">
    <VisuallyHidden tag="div">Block-level hidden text uses a div.</VisuallyHidden>
    The utility hides text, never a focusable child.
  </p>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-3);
    max-width: 60ch;
  }

  .demo-line {
    margin: 0;
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }
</style>

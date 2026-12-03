<script lang="ts">
  import Link from '$lib/components/Link.svelte';
</script>

<div class="demo-stack">
  <p class="demo-line">
    A <Link href="/components">default link</Link> keeps the accent colour and underline.
  </p>
  <p class="demo-line">
    A <Link href="/components" variant="subtle">subtle link</Link> sits in secondary copy.
  </p>
  <p class="demo-line">
    An <Link href="https://example.com" external>external link</Link> opens in a new tab and sets
    rel.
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

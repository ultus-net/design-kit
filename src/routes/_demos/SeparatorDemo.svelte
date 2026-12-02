<script lang="ts">
  import Separator from '$lib/components/Separator.svelte';
</script>

<div class="demo-stack">
  <section class="section">
    <h3 class="section__title">Tokens</h3>
    <p class="section__body">Primitives, profiles and the two modes.</p>
  </section>

  <Separator />

  <section class="section">
    <h3 class="section__title">Components</h3>
    <p class="section__body">Thirty-eight Svelte 5 pieces, typed and token only.</p>
  </section>

  <Separator decorative />

  <p class="note">The rule above is decorative, so assistive technology skips it.</p>

  <div class="row">
    <span class="row__item">Preview</span>
    <Separator orientation="vertical" />
    <span class="row__item">Code</span>
    <Separator orientation="vertical" />
    <span class="row__item">Diff</span>
  </div>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-4);
    max-width: 34rem;
  }

  .section {
    display: grid;
    gap: var(--fw-space-1);
  }

  .section__title {
    margin: 0;
    font-size: var(--fw-font-size-body-sm);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-sm);
  }

  .section__body,
  .note {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .row {
    display: flex;
    align-items: center;
    gap: var(--fw-space-1);
    font-size: var(--fw-font-size-body-xs);
  }

  .row__item {
    color: var(--fw-text);
    padding-block: var(--fw-space-2);
  }
</style>

<script lang="ts">
  import Spinner from '$lib/components/Spinner.svelte';
</script>

<div class="demo-stack">
  <div class="spinner-row">
    <Spinner size="sm" label="Loading small" />
    <Spinner label="Loading medium" />
    <Spinner size="lg" label="Loading large" />
  </div>
  <p class="note">
    Three sizes. The ring is decorative and the status carries the label, so an assistive
    technology user hears the loading state without hearing the shape.
  </p>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-4);
    max-width: 360px;
  }

  .spinner-row {
    display: flex;
    align-items: center;
    gap: var(--fw-space-5);
  }

  .note {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

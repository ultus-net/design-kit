<script lang="ts">
  import HoverCard from '$lib/components/HoverCard.svelte';
</script>

<div class="demo-stack">
  <p class="demo-line">
    The build
    <HoverCard label="fails on contrast">
      <div class="card">
        <p class="card__title">Contrast gate</p>
        <p class="card__body">Three colour pairs drifted below 4.5:1 in the dark profile.</p>
      </div>
    </HoverCard>
    when a token pair drops below the ratio.
  </p>

  <p class="demo-line">
    The queue
    <HoverCard label="holds four runs" placement="top">
      <p class="card__body">Held runs wait for a human review before they retry.</p>
    </HoverCard>
    until someone clears them.
  </p>

  <p class="demo-line">
    The
    <HoverCard label="signal token" placement="start">
      <p class="card__body">The accent that marks the active navigation item.</p>
    </HoverCard>
    moves to oxide when the palette changes.
  </p>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-6);
    max-width: 34rem;
    font-size: var(--fw-font-size-body-sm);
    line-height: var(--fw-line-height-body-sm);
  }

  .demo-line {
    margin: 0;
    color: var(--fw-text-muted);
  }

  .card {
    display: grid;
    gap: var(--fw-space-2);
  }

  .card__title {
    margin: 0;
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xs);
  }

  .card__body {
    margin: 0;
    color: var(--fw-text-muted);
  }
</style>

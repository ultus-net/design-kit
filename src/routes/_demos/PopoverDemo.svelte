<script lang="ts">
  import Popover from '$lib/components/Popover.svelte';

  let open = $state(false);
</script>

<div class="demo-row">
  <Popover label="Filters" bind:open contentLabel="Filter options">
    <div class="panel">
      <p class="panel__title">Status</p>
      <p class="panel__body">Failing, passing and queued runs are all shown.</p>
      <button type="button" class="panel__action" onclick={() => (open = false)}>Apply</button>
    </div>
  </Popover>

  <Popover label="Above" placement="top" contentLabel="Placement note">
    <p class="panel__body">Preferred side is above the trigger.</p>
  </Popover>

  <Popover label="Start" placement="start" contentLabel="Placement note">
    <p class="panel__body">Preferred side is before the trigger.</p>
  </Popover>

  <Popover label="Locked" contentLabel="Locked note" disabled>
    <p class="panel__body">Never shown.</p>
  </Popover>
</div>

<div class="demo-row">
  <Popover label="Nested content" contentLabel="Run actions">
    <div class="panel">
      <p class="panel__title">Run 10428</p>
      <ul class="panel__list">
        <li>Three colour pairs drifted.</li>
        <li>Signal moved to oxide.</li>
      </ul>
      <button type="button" class="panel__action">Open run</button>
    </div>
  </Popover>
</div>

<style>
  .demo-row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--fw-space-6);
    padding-block: var(--fw-space-4);
  }

  .panel {
    display: grid;
    gap: var(--fw-space-3);
  }

  .panel__title {
    margin: 0;
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xs);
  }

  .panel__body {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .panel__list {
    display: grid;
    gap: var(--fw-space-1);
    margin: 0;
    padding-left: var(--fw-space-4);
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .panel__action {
    justify-self: start;
    padding: var(--fw-space-2) var(--fw-space-3);
    border: 1px solid var(--fw-accent);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-accent);
    color: var(--fw-on-accent);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    cursor: pointer;
  }
</style>

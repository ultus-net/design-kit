<script lang="ts">
  import ScrollArea from '$lib/components/ScrollArea.svelte';

  const events = [
    '10:42:01 Import queued for 42 orders.',
    '10:42:03 Carrier feed accepted the batch.',
    '10:42:05 Address check held three orders.',
    '10:42:07 Contrast gate passed 186 pairs.',
    '10:42:09 Signal token moved to oxide.',
    '10:42:11 Publish step wrote 42 files.',
    '10:42:14 Cache invalidated for the profile pages.',
    '10:42:16 Queue drained, no retries pending.'
  ];
</script>

<div class="demo-stack">
  <ScrollArea label="Run log" maxHeight="11rem">
    <ol class="log">
      {#each events as event (event)}
        <li class="log__line">{event}</li>
      {/each}
    </ol>
  </ScrollArea>

  <ScrollArea label="Release notes">
    <p class="note">
      A scroll area without a max height grows with its content, and still takes focus so the
      scroll keys reach it.
    </p>
  </ScrollArea>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-5);
    max-width: 34rem;
  }

  .log {
    display: grid;
    gap: var(--fw-space-2);
    margin: 0;
    padding: var(--fw-space-4);
    list-style: none;
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .log__line {
    color: var(--fw-text-muted);
    white-space: nowrap;
  }

  .note {
    margin: 0;
    padding: var(--fw-space-4);
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

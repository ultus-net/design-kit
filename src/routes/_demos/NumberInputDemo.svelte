<script lang="ts">
  import NumberInput from '$lib/components/NumberInput.svelte';

  let retries = $state(3);
  let workers = $state(4);
</script>

<div class="demo-stack">
  <NumberInput
    label="Retries"
    bind:value={retries}
    min={1}
    max={10}
    step={1}
    hint="Attempts after the first failure."
  />
  <NumberInput
    label="Workers"
    bind:value={workers}
    min={1}
    max={32}
    step={2}
    hint="Concurrent jobs in the queue."
  />
  <NumberInput label="Locked seats" value={8} min={1} max={12} hint="Set by the plan." disabled />
  <NumberInput label="Port" value={3000} min={1024} max={65535} error="Port 3000 is taken." />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-5);
    max-width: 24rem;
  }
</style>

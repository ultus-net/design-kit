<script lang="ts">
  import AlertDialog from '$lib/components/AlertDialog.svelte';
  import Button from '$lib/components/Button.svelte';

  let open = $state(false);
  let dangerOpen = $state(false);
  let result = $state('No action yet.');

  function confirm() {
    result = 'Confirmed.';
  }

  function cancel() {
    result = 'Cancelled.';
  }

  function confirmDanger() {
    result = 'Deleted.';
  }
</script>

<div class="demo-stack">
  <div class="demo-trigger">
    <Button onclick={() => (open = true)}>Publish report</Button>
    <Button variant="danger" onclick={() => (dangerOpen = true)}>Delete report</Button>
  </div>
  <p class="demo-copy" aria-live="polite">{result}</p>

  <AlertDialog
    id="publish-report"
    title="Publish this report?"
    description="Everyone in the workspace can read it once published."
    confirmLabel="Publish"
    bind:open
    onconfirm={confirm}
    oncancel={cancel}
  />

  <AlertDialog
    id="delete-report"
    title="Delete this report?"
    description="This removes the report and its history. This cannot be undone."
    confirmLabel="Delete"
    variant="danger"
    bind:open={dangerOpen}
    onconfirm={confirmDanger}
    oncancel={cancel}
  />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-4);
  }

  .demo-trigger {
    display: flex;
    flex-wrap: wrap;
    gap: var(--fw-space-2);
  }

  .demo-copy {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-s);
  }
</style>

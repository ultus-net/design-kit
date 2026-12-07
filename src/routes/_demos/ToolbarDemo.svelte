<script lang="ts">
  import Button from '$lib/components/Button.svelte';
  import Toolbar from '$lib/components/Toolbar.svelte';

  let last = $state('No action yet');
</script>

<Toolbar label="Edit actions">
  <Button size="sm" variant="secondary" onclick={() => (last = 'Undo')}>Undo</Button>
  <Button size="sm" variant="secondary" onclick={() => (last = 'Redo')}>Redo</Button>
  <Button size="sm" variant="danger" onclick={() => (last = 'Delete')}>Delete</Button>
</Toolbar>

<p class="note">Arrow keys move between the actions; the last action is {last}.</p>

<style>
  .note {
    margin-block-start: var(--fw-space-3);
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

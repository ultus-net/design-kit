<script lang="ts">
  import ContextMenu from '$lib/components/ContextMenu.svelte';

  let action = $state('No action yet.');

  const items = [
    { id: 'copy', label: 'Copy run id' },
    { id: 'rename', label: 'Rename run' },
    { id: 'archive', label: 'Archive run', disabled: true },
    { id: 'delete', label: 'Delete run' }
  ];
</script>

<div class="demo-stack">
  <ContextMenu {items} onSelect={(id) => (action = `Selected ${id}.`)}>
    <div class="panel">
      <p class="panel__title">Run 10428</p>
      <p class="panel__body">
        Right-click anywhere in this panel, or focus it and press Shift+F10.
      </p>
    </div>
  </ContextMenu>
  <p class="note">{action}</p>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-4);
    max-width: 30rem;
  }

  .panel {
    display: grid;
    gap: var(--fw-space-2);
    padding: var(--fw-space-4);
    border: 1px dashed var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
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

  .note {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
  }
</style>

<script lang="ts">
  import TreeView from '$lib/components/TreeView.svelte';
  import type { TreeNode } from '$lib/components/tree-model';

  const items: TreeNode[] = [
    { id: 'components', label: 'Components', children: [
      { id: 'calendar', label: 'Calendar' },
      { id: 'datepicker', label: 'DatePicker' },
      { id: 'treeview', label: 'TreeView' }
    ]},
    { id: 'tokens', label: 'Tokens', children: [
      { id: 'colour', label: 'Colour' },
      { id: 'spacing', label: 'Spacing' }
    ]},
    { id: 'roadmap', label: 'Roadmap' }
  ];

  let value = $state('calendar');
  let expanded = $state(['components', 'tokens']);

  function labelFor(id: string): string {
    const findLabel = (nodes: TreeNode[], targetId: string): string | null => {
      for (const node of nodes) {
        if (node.id === targetId) return node.label;
        const found = node.children ? findLabel(node.children, targetId) : null;
        if (found !== null) return found;
      }
      return null;
    };
    return findLabel(items, id) ?? 'No selection';
  }
</script>

<div class="demo-stack">
  <TreeView label="Project tree" items={items} bind:value bind:expanded />
  <p class="readout">Selected: <strong>{labelFor(value)}</strong></p>
  <p class="note">
    Arrow keys move, Right expands or enters a child, Left collapses or returns to the parent,
    Enter or Space selects, and the glyph toggles without selecting.
  </p>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-3);
    justify-items: start;
    max-width: 34rem;
  }

  .readout {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .readout strong {
    color: var(--fw-text);
    font-weight: var(--fw-weight-semibold);
  }

  .note {
    max-width: 60ch;
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

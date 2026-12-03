<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { flattenVisible, type TreeNode } from './tree-model';

  interface Props {
    label: string;
    items: TreeNode[];
    value?: string;
    expanded?: string[];
    onSelect?: (id: string) => void;
    onToggle?: (id: string, expanded: boolean) => void;
  }

  let {
    label,
    items,
    value = $bindable(''),
    expanded = $bindable([]),
    onSelect,
    onToggle
  }: Props = $props();

  const visible = $derived(flattenVisible(items, expanded));
  const visibleIds = $derived(visible.map((node) => node.id));

  const parentById = $derived.by(() => {
    const map = new Map<string, string | null>();
    function walk(nodes: TreeNode[], parentId: string | null): void {
      for (const node of nodes) {
        map.set(node.id, parentId);
        if (node.children) walk(node.children, node.id);
      }
    }
    walk(items, null);
    return map;
  });

  // Read the initial visible set once so the tab stop is right on first render.
  let focusedId = $state<string>(
    untrack(() => (value && visibleIds.includes(value) ? value : (visibleIds[0] ?? '')))
  );

  let root: HTMLDivElement;

  // A controlled parent can set value after mount. Follow it without moving DOM
  // focus, and leave the view alone while the user navigates unselected rows.
  $effect(() => {
    const next = value;
    const ids = untrack(() => visibleIds);
    if (!next || !ids.includes(next)) return;
    if (untrack(() => focusedId) === next) return;
    focusedId = next;
  });

  // Capture whether the row about to disappear holds DOM focus, before the
  // DOM update removes it.
  let focusedRowWasRemoved = false;

  $effect.pre(() => {
    const ids = visibleIds;
    const current = untrack(() => focusedId);
    focusedRowWasRemoved =
      !ids.includes(current) &&
      untrack(
        () =>
          document.activeElement instanceof HTMLElement &&
          document.activeElement.dataset.treeId === current
      );
  });

  // A toggle or a parent-driven expanded change can hide the focused node.
  // Fall back to the nearest visible ancestor, then the first visible row.
  $effect(() => {
    const ids = visibleIds;
    const current = untrack(() => focusedId);
    if (ids.length === 0 || ids.includes(current)) return;

    let next = ids[0];
    let ancestor = parentById.get(current) ?? null;
    while (ancestor !== null) {
      if (ids.includes(ancestor)) {
        next = ancestor;
        break;
      }
      ancestor = parentById.get(ancestor) ?? null;
    }
    focusedId = next;
    if (focusedRowWasRemoved) void moveFocus(next);
  });

  async function moveFocus(id: string) {
    focusedId = id;
    await tick();
    root?.querySelector<HTMLElement>(`[data-tree-id="${CSS.escape(id)}"]`)?.focus();
  }

  function toggle(id: string) {
    const node = visible.find((candidate) => candidate.id === id);
    if (!node?.hasChildren) return;

    const next = !node.expanded;
    expanded = next ? [...expanded, id] : expanded.filter((candidate) => candidate !== id);
    onToggle?.(id, next);

    // Keep the tab stop on the parent once its focused child disappears.
    if (!next) void moveFocus(id);
  }

  function select(id: string) {
    value = id;
    onSelect?.(id);
    focusedId = id;
  }

  function onRowClick(event: MouseEvent, id: string) {
    const target = event.target;
    if (target instanceof Element && target.closest('.fw-tree__twisty')) {
      event.stopPropagation();
      toggle(id);
      return;
    }
    select(id);
  }

  function onKeydown(event: KeyboardEvent) {
    const index = visibleIds.indexOf(focusedId);
    const node = index >= 0 ? visible[index] : undefined;
    const go = (id: string | undefined) => {
      if (id) void moveFocus(id);
    };

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        go(visibleIds[Math.min(index + 1, visibleIds.length - 1)]);
        return;
      case 'ArrowUp':
        event.preventDefault();
        go(visibleIds[Math.max(index - 1, 0)]);
        return;
      case 'Home':
        event.preventDefault();
        go(visibleIds[0]);
        return;
      case 'End':
        event.preventDefault();
        go(visibleIds[visibleIds.length - 1]);
        return;
      case 'ArrowRight':
        event.preventDefault();
        if (!node) return;
        if (node.hasChildren && !node.expanded) {
          toggle(node.id);
          return;
        }
        if (node.hasChildren && node.expanded) {
          go(visibleIds[index + 1]);
        }
        return;
      case 'ArrowLeft':
        event.preventDefault();
        if (!node) return;
        if (node.hasChildren && node.expanded) {
          toggle(node.id);
          return;
        }
        if (node.parentId) go(node.parentId);
        return;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (node) select(node.id);
        return;
      default:
        return;
    }
  }
</script>

<div class="fw-tree" bind:this={root}>
  {#if visible.length === 0}
    <p class="fw-tree__empty">No items.</p>
  {:else}
    <ul class="fw-tree__list" role="tree" aria-label={label}>
      {#each visible as node (node.id)}
        <li role="none">
          <div
            class="fw-tree__row"
            role="treeitem"
            data-tree-id={node.id}
            aria-level={node.depth + 1}
            aria-setsize={node.setsize}
            aria-posinset={node.posinset}
            aria-selected={node.id === value}
            aria-expanded={node.hasChildren ? node.expanded : undefined}
            tabindex={node.id === focusedId ? 0 : -1}
            style={`padding-inline-start: calc(var(--fw-space-2) + ${node.depth} * var(--fw-space-4))`}
            onclick={(event) => onRowClick(event, node.id)}
            onkeydown={onKeydown}
          >
            <span class="fw-tree__twisty" aria-hidden="true"
              >{node.hasChildren ? (node.expanded ? '▾' : '▸') : ''}</span
            >
            <span class="fw-tree__label">{node.label}</span>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .fw-tree {
    display: grid;
    gap: var(--fw-space-1);
    inline-size: min(100%, 20rem);
    padding: var(--fw-space-2);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-md);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .fw-tree__list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .fw-tree__row {
    display: flex;
    align-items: center;
    gap: var(--fw-space-1);
    min-block-size: var(--fw-space-8);
    padding-inline-end: var(--fw-space-2);
    border-radius: var(--fw-radius-sm);
    cursor: pointer;
  }

  .fw-tree__row:hover:not([aria-selected='true']) {
    background: var(--fw-sunken);
  }

  .fw-tree__row[aria-selected='true'] {
    background: var(--fw-accent);
    color: var(--fw-on-accent);
    font-weight: var(--fw-weight-semibold);
  }

  .fw-tree__row[aria-selected='true'] .fw-tree__twisty {
    color: inherit;
  }

  .fw-tree__row:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-tree__twisty {
    display: inline-grid;
    place-content: center;
    flex: none;
    inline-size: var(--fw-space-4);
    color: var(--fw-text-muted);
  }

  .fw-tree__label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .fw-tree__empty {
    margin: 0;
    padding: var(--fw-space-2);
    color: var(--fw-text-muted);
  }
</style>

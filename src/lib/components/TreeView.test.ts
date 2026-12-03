import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import TreeView from './TreeView.svelte';
import type { TreeNode } from './tree-model';

const items: TreeNode[] = [
  {
    id: 'components',
    label: 'Components',
    children: [
      { id: 'calendar', label: 'Calendar' },
      { id: 'datepicker', label: 'DatePicker' }
    ]
  },
  { id: 'tokens', label: 'Tokens', children: [{ id: 'colour', label: 'Colour' }] },
  { id: 'roadmap', label: 'Roadmap' }
];

function tabStop(container: HTMLElement): HTMLElement | null {
  return container.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]');
}

function renderTree(props: Record<string, unknown> = {}) {
  return render(TreeView, {
    props: { label: 'Project', items, value: '', expanded: [], ...props }
  });
}

function tabId(container: HTMLElement): string | null {
  return tabStop(container)?.getAttribute('data-tree-id') ?? null;
}

async function press(container: HTMLElement, key: string) {
  const row = tabStop(container);
  if (!row) throw new Error('No tree item has the tab stop.');
  return fireEvent.keyDown(row, { key });
}

describe('TreeView', () => {
  it('renders a labelled tree with three roots and one tab stop', () => {
    const { container } = renderTree();

    const tree = screen.getByRole('tree', { name: 'Project' });
    const rows = screen.getAllByRole('treeitem');

    expect(tree.tagName).toBe('UL');
    expect(rows).toHaveLength(3);

    const first = rows[0];
    expect(first.getAttribute('data-tree-id')).toBe('components');
    expect(first.getAttribute('aria-level')).toBe('1');
    expect(first.getAttribute('aria-setsize')).toBe('3');
    expect(first.getAttribute('aria-posinset')).toBe('1');
    expect(first.getAttribute('aria-expanded')).toBe('false');
    expect(container.querySelectorAll('[role="treeitem"][tabindex="0"]')).toHaveLength(1);
    expect(tabId(container)).toBe('components');
  });

  it('moves the tab stop with the arrow keys, Home and End', async () => {
    const { container } = renderTree();

    await press(container, 'ArrowDown');
    await tick();
    expect(tabId(container)).toBe('tokens');
    expect(document.activeElement).toBe(tabStop(container));

    await press(container, 'ArrowUp');
    await tick();
    expect(tabId(container)).toBe('components');

    await press(container, 'End');
    await tick();
    expect(tabId(container)).toBe('roadmap');

    await press(container, 'ArrowDown');
    await tick();
    expect(tabId(container)).toBe('roadmap');

    await press(container, 'Home');
    await tick();
    expect(tabId(container)).toBe('components');

    await press(container, 'ArrowUp');
    await tick();
    expect(tabId(container)).toBe('components');
  });

  it('expands with ArrowRight, enters the child and collapses with ArrowLeft', async () => {
    const { container } = renderTree();

    await press(container, 'ArrowRight');
    await tick();

    expect(screen.getAllByRole('treeitem')).toHaveLength(5);
    expect(screen.getByRole('treeitem', { name: 'Components' }).getAttribute('aria-expanded')).toBe(
      'true'
    );
    expect(tabId(container)).toBe('components');

    await press(container, 'ArrowRight');
    await tick();
    expect(tabId(container)).toBe('calendar');

    await press(container, 'ArrowLeft');
    await tick();
    expect(tabId(container)).toBe('components');

    await press(container, 'ArrowLeft');
    await tick();

    expect(screen.getAllByRole('treeitem')).toHaveLength(3);
    expect(tabId(container)).toBe('components');
  });

  it('selects the focused node with Enter and Space', async () => {
    const onSelect = vi.fn();
    const { container } = renderTree({ onSelect });

    const enterDispatched = await press(container, 'Enter');
    await tick();

    expect(enterDispatched).toBe(false);
    expect(onSelect).toHaveBeenCalledWith('components');
    expect(
      screen.getByRole('treeitem', { name: 'Components' }).getAttribute('aria-selected')
    ).toBe('true');

    await press(container, 'ArrowDown');
    await tick();

    const spaceDispatched = await press(container, ' ');
    await tick();

    expect(spaceDispatched).toBe(false);
    expect(onSelect).toHaveBeenLastCalledWith('tokens');
    expect(screen.getByRole('treeitem', { name: 'Tokens' }).getAttribute('aria-selected')).toBe(
      'true'
    );
    expect(
      screen.getByRole('treeitem', { name: 'Components' }).getAttribute('aria-selected')
    ).toBe('false');
    expect(tabId(container)).toBe('tokens');
  });

  it('selects on row click and toggles on the disclosure glyph without selecting', async () => {
    const onSelect = vi.fn();
    renderTree({ onSelect });

    const tokens = screen.getByRole('treeitem', { name: 'Tokens' });
    await fireEvent.click(tokens);

    expect(onSelect).toHaveBeenCalledWith('tokens');
    expect(screen.getByRole('treeitem', { name: 'Tokens' }).getAttribute('aria-selected')).toBe(
      'true'
    );

    onSelect.mockClear();
    const twisty = tokens.querySelector('.fw-tree__twisty');
    expect(twisty).toBeTruthy();
    await fireEvent.click(twisty as Element);
    await tick();

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('treeitem', { name: 'Tokens' }).getAttribute('aria-expanded')).toBe(
      'true'
    );
    expect(screen.getAllByRole('treeitem')).toHaveLength(4);
  });

  it('calls onToggle with the next expanded state', async () => {
    const onToggle = vi.fn();
    const { container } = renderTree({ onToggle });

    await press(container, 'ArrowRight');
    await tick();
    expect(onToggle).toHaveBeenCalledWith('components', true);

    await press(container, 'ArrowLeft');
    await tick();
    expect(onToggle).toHaveBeenCalledWith('components', false);
    expect(onToggle).toHaveBeenCalledTimes(2);
  });

  it('keeps the tab stop on a parent when expanding it reveals the selected child', async () => {
    const { container } = renderTree({ value: 'calendar' });

    expect(tabId(container)).toBe('components');

    await press(container, 'ArrowRight');
    await tick();

    expect(tabId(container)).toBe('components');
    expect(screen.getAllByRole('treeitem')).toHaveLength(5);

    await press(container, 'ArrowRight');
    await tick();
    expect(tabId(container)).toBe('calendar');
  });

  it('follows a parent-driven value only while the node is visible', async () => {
    const { container, rerender } = renderTree({ expanded: ['components'] });

    expect(tabId(container)).toBe('components');

    await rerender({ value: 'datepicker' });
    await tick();
    expect(tabId(container)).toBe('datepicker');

    await rerender({ value: 'colour' });
    await tick();
    expect(tabId(container)).toBe('datepicker');
  });

  it('moves DOM focus to the visible ancestor when a parent-driven change hides the row', async () => {
    const { container, rerender } = renderTree({ expanded: ['components'] });

    await press(container, 'ArrowDown');
    await tick();
    expect(tabId(container)).toBe('calendar');
    expect(document.activeElement).toBe(tabStop(container));

    await rerender({ expanded: [] });
    await tick();
    await tick();

    expect(screen.getAllByRole('treeitem')).toHaveLength(3);
    expect(tabId(container)).toBe('components');
    expect(document.activeElement).toBe(tabStop(container));
  });

  it('returns the tab stop to the parent when collapsing the focused branch', async () => {
    const { container } = renderTree();

    await press(container, 'ArrowRight');
    await tick();
    await press(container, 'ArrowRight');
    await tick();
    expect(tabId(container)).toBe('calendar');

    const components = screen.getByRole('treeitem', { name: 'Components' });
    const twisty = components.querySelector('.fw-tree__twisty');
    await fireEvent.click(twisty as Element);
    await tick();

    expect(screen.getAllByRole('treeitem')).toHaveLength(3);
    expect(tabId(container)).toBe('components');
    expect(document.activeElement).toBe(tabStop(container));
  });

  it('renders an empty state instead of the tree', () => {
    render(TreeView, { props: { label: 'Project', items: [], value: '', expanded: [] } });

    expect(screen.getByText('No items.')).toBeTruthy();
    expect(screen.queryByRole('tree')).toBeNull();
  });
});

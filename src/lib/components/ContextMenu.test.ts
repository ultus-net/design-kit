import { fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import ContextMenu from './ContextMenu.svelte';

const region = createRawSnippet(() => ({
  render: () => '<p>Right-click this panel.</p>'
}));

const items = [
  { id: 'copy', label: 'Copy' },
  { id: 'rename', label: 'Rename' },
  { id: 'archive', label: 'Archive', disabled: true },
  { id: 'delete', label: 'Delete' }
];

describe('ContextMenu', () => {
  it('opens at the pointer on a context menu event', async () => {
    render(ContextMenu, { props: { items, children: region } });

    const panel = screen.getByText('Right-click this panel.').parentElement as HTMLElement;
    await fireEvent.contextMenu(panel, { clientX: 40, clientY: 60 });
    await tick();

    const menu = screen.getByRole('menu');

    expect(menu.style.left).toBe('40px');
    expect(menu.style.top).toBe('60px');
    expect(screen.getByRole('menuitem', { name: 'Copy' })).toBeTruthy();
  });

  it('opens from the keyboard and focuses the first enabled item', async () => {
    render(ContextMenu, { props: { items, children: region } });

    const panel = screen.getByText('Right-click this panel.').parentElement as HTMLElement;
    panel.focus();

    await fireEvent.keyDown(panel, { key: 'F10', shiftKey: true });
    await tick();

    expect(screen.getByRole('menu')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Copy' }));
  });

  it('moves with the arrow keys and skips a disabled item', async () => {
    render(ContextMenu, { props: { items, children: region } });

    const panel = screen.getByText('Right-click this panel.').parentElement as HTMLElement;
    await fireEvent.contextMenu(panel, { clientX: 10, clientY: 10 });
    await tick();

    const menu = screen.getByRole('menu');
    await fireEvent.keyDown(menu, { key: 'ArrowDown' });
    await fireEvent.keyDown(menu, { key: 'ArrowDown' });
    await tick();

    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Delete' }));
  });

  it('selects the active item with Enter and closes', async () => {
    const onSelect = vi.fn();
    render(ContextMenu, { props: { items, children: region, onSelect } });

    const panel = screen.getByText('Right-click this panel.').parentElement as HTMLElement;
    await fireEvent.contextMenu(panel, { clientX: 10, clientY: 10 });
    await tick();

    const menu = screen.getByRole('menu');
    await fireEvent.keyDown(menu, { key: 'ArrowDown' });
    await fireEvent.keyDown(menu, { key: 'Enter' });
    await tick();

    expect(onSelect).toHaveBeenCalledWith('rename');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('closes on Escape and returns focus to the region', async () => {
    render(ContextMenu, { props: { items, children: region } });

    const panel = screen.getByText('Right-click this panel.').parentElement as HTMLElement;
    panel.focus();
    await fireEvent.contextMenu(panel, { clientX: 10, clientY: 10 });
    await tick();

    await fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    await tick();

    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(panel);
  });

  it('closes on an outside pointerdown', async () => {
    render(ContextMenu, { props: { items, children: region } });

    const panel = screen.getByText('Right-click this panel.').parentElement as HTMLElement;
    await fireEvent.contextMenu(panel, { clientX: 10, clientY: 10 });
    await tick();

    await fireEvent.pointerDown(document.body);
    await tick();

    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('opens with only disabled items, all marked disabled', async () => {
    render(ContextMenu, {
      props: {
        items: [
          { id: 'archive', label: 'Archive', disabled: true },
          { id: 'delete', label: 'Delete', disabled: true }
        ],
        children: region
      }
    });

    const panel = screen.getByText('Right-click this panel.').parentElement as HTMLElement;
    await fireEvent.contextMenu(panel, { clientX: 10, clientY: 10 });
    await tick();

    expect(screen.getByRole('menu')).toBeTruthy();
    expect((screen.getByRole('menuitem', { name: 'Archive' }) as HTMLButtonElement).disabled).toBe(
      true
    );
    expect((screen.getByRole('menuitem', { name: 'Delete' }) as HTMLButtonElement).disabled).toBe(
      true
    );
  });
});

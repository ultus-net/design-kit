import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import UserMenu from './UserMenu.svelte';

interface Item {
  id: string;
  label: string;
}

const accountItems: Item[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'settings', label: 'Settings' },
  { id: 'signout', label: 'Sign out' }
];

function renderUserMenu(onSelect = vi.fn()) {
  return render(UserMenu, {
    props: {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      avatar: { src: '/favicon.svg', alt: 'Ada Lovelace' },
      items: accountItems,
      onSelect
    }
  });
}

describe('UserMenu', () => {
  it('the trigger carries aria-haspopup and a false aria-expanded while closed', () => {
    renderUserMenu();

    const trigger = screen.getByRole('button', { name: 'Ada Lovelace' });
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('opens on click with the avatar, name and email header and one menuitem per item', async () => {
    const { container } = renderUserMenu();

    expect(container.querySelector('.fw-user-menu__avatar img')?.getAttribute('src')).toBe(
      '/favicon.svg'
    );

    const trigger = screen.getByRole('button', { name: 'Ada Lovelace' });
    await fireEvent.click(trigger);
    await tick();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    const menu = screen.getByRole('menu', { name: 'Ada Lovelace' });
    expect(trigger.getAttribute('aria-controls')).toBe(menu.id);
    expect(container.querySelector('.fw-user-menu__header-name')?.textContent).toBe('Ada Lovelace');
    expect(screen.getByText('ada@example.com')).toBeTruthy();
    expect(screen.getAllByRole('menuitem')).toHaveLength(accountItems.length);
  });

  it('ArrowDown and ArrowUp move between items', async () => {
    renderUserMenu();

    const trigger = screen.getByRole('button', { name: 'Ada Lovelace' });

    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    await tick();

    const items = screen.getAllByRole('menuitem');
    expect(document.activeElement).toBe(items[0]);

    await fireEvent.keyDown(items[0], { key: 'ArrowDown' });
    await tick();

    expect(document.activeElement).toBe(items[1]);

    await fireEvent.keyDown(items[1], { key: 'ArrowUp' });
    await tick();

    expect(document.activeElement).toBe(items[0]);
  });

  it('Escape closes the menu and returns focus to the trigger', async () => {
    renderUserMenu();

    const trigger = screen.getByRole('button', { name: 'Ada Lovelace' });

    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    await tick();

    const items = screen.getAllByRole('menuitem');
    expect(document.activeElement).toBe(items[0]);

    await fireEvent.keyDown(items[0], { key: 'Escape' });
    await tick();

    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('a pointerdown outside closes the menu', async () => {
    renderUserMenu();

    const trigger = screen.getByRole('button', { name: 'Ada Lovelace' });

    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    await tick();

    expect(screen.getByRole('menu', { name: 'Ada Lovelace' })).toBeTruthy();

    await fireEvent.pointerDown(document.body);
    await tick();

    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('selecting an item calls onSelect with its id, closes, and returns focus to the trigger', async () => {
    const onSelect = vi.fn();
    renderUserMenu(onSelect);

    const trigger = screen.getByRole('button', { name: 'Ada Lovelace' });

    await fireEvent.click(trigger);
    await tick();

    await fireEvent.click(screen.getByRole('menuitem', { name: 'Settings' }));
    await tick();

    expect(onSelect).toHaveBeenCalledWith('settings');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});

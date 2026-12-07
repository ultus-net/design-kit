import { fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import Toolbar from './Toolbar.svelte';

const threeButtons = createRawSnippet(() => ({
  render: () =>
    '<div><button type="button">First</button><button type="button">Second</button><button type="button">Third</button></div>'
}));

const middleDisabled = createRawSnippet(() => ({
  render: () =>
    '<div><button type="button">First</button><button type="button" disabled>Disabled</button><button type="button">Third</button></div>'
}));

const withInput = createRawSnippet(() => ({
  render: () =>
    '<div><button type="button">First</button><input aria-label="Nested filter" /></div>'
}));

describe('Toolbar', () => {
  it('renders a labelled toolbar with one roving tab stop', async () => {
    render(Toolbar, { props: { label: 'Actions', children: threeButtons } });
    await tick();

    expect(screen.getByRole('toolbar', { name: 'Actions' })).toBeTruthy();
    expect(screen.getByRole('toolbar').getAttribute('aria-orientation')).toBe('horizontal');

    const buttons = screen.getAllByRole('button');
    expect(buttons.map((button) => button.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
  });

  it('moves focus with ArrowRight, ArrowLeft, Home and End, wrapping at both ends', async () => {
    render(Toolbar, { props: { label: 'Actions', children: threeButtons } });
    await tick();

    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });
    const third = screen.getByRole('button', { name: 'Third' });

    first.focus();
    await fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(second);

    await fireEvent.keyDown(second, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(third);

    await fireEvent.keyDown(third, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(first);

    await fireEvent.keyDown(first, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(third);

    await fireEvent.keyDown(third, { key: 'Home' });
    expect(document.activeElement).toBe(first);

    await fireEvent.keyDown(first, { key: 'End' });
    expect(document.activeElement).toBe(third);
  });

  it('skips a disabled action', async () => {
    render(Toolbar, { props: { label: 'Actions', children: middleDisabled } });
    await tick();

    const first = screen.getByRole('button', { name: 'First' });
    const third = screen.getByRole('button', { name: 'Third' });

    first.focus();
    await fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(third);

    await fireEvent.keyDown(third, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(first);
  });

  it('leaves arrow keys to a nested input', async () => {
    render(Toolbar, { props: { label: 'Actions', children: withInput } });
    await tick();

    const input = screen.getByRole('textbox', { name: 'Nested filter' });
    input.focus();
    await fireEvent.keyDown(input, { key: 'ArrowRight' });

    expect(document.activeElement).toBe(input);
    expect(screen.getByRole('button', { name: 'First' }).getAttribute('tabindex')).toBe('0');
  });
});

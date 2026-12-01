import { fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import Popover from './Popover.svelte';

const body = createRawSnippet(() => ({
  render: () => '<p>Filters apply to the current view.</p><button type="button">Apply</button>'
}));

function mockViewport(rect: Partial<DOMRect>) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    width: 200,
    height: 100,
    top: 0,
    right: 200,
    bottom: 100,
    left: 0,
    toJSON: () => ({}),
    ...rect
  } as DOMRect);
}

describe('Popover', () => {
  it('opens from the trigger and wires the ARIA relationship', async () => {
    render(Popover, { props: { label: 'Filters', children: body } });

    const trigger = screen.getByRole('button', { name: 'Filters' });

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('dialog')).toBeNull();

    await fireEvent.click(trigger);
    await tick();

    const content = screen.getByRole('dialog', { name: 'Filters' });

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(content.id);
    expect(screen.getByText('Filters apply to the current view.')).toBeTruthy();
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    render(Popover, { props: { label: 'Filters', children: body } });

    const trigger = screen.getByRole('button', { name: 'Filters' });
    trigger.focus();

    await fireEvent.click(trigger);
    await tick();
    await fireEvent.keyDown(window, { key: 'Escape' });
    await tick();

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on an outside pointerdown and stays open on an inside one', async () => {
    render(Popover, { props: { label: 'Filters', children: body } });

    const trigger = screen.getByRole('button', { name: 'Filters' });
    await fireEvent.click(trigger);
    await tick();

    const content = screen.getByRole('dialog');

    await fireEvent.pointerDown(content);
    await tick();
    expect(screen.queryByRole('dialog')).toBeTruthy();

    await fireEvent.pointerDown(document.body);
    await tick();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('flips from bottom to top when the preferred side has no room', async () => {
    mockViewport({ top: 1900, bottom: 2000 });

    render(Popover, { props: { label: 'Filters', children: body } });

    await fireEvent.click(screen.getByRole('button', { name: 'Filters' }));
    await tick();

    expect(screen.getByRole('dialog').getAttribute('data-placement')).toBe('top');
  });

  it('keeps the requested placement when it fits', async () => {
    render(Popover, { props: { label: 'Filters', placement: 'end', children: body } });

    await fireEvent.click(screen.getByRole('button', { name: 'Filters' }));
    await tick();

    expect(screen.getByRole('dialog').getAttribute('data-placement')).toBe('end');
  });

  it('does not open when disabled', async () => {
    render(Popover, { props: { label: 'Filters', disabled: true, children: body } });

    await fireEvent.click(screen.getByRole('button', { name: 'Filters' }));
    await tick();

    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

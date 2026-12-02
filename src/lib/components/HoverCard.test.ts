import { fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HoverCard from './HoverCard.svelte';

const body = createRawSnippet(() => ({
  render: () => '<p>Three colour pairs drifted on the last run.</p>'
}));

const props = { label: 'Run 10428', children: body, openDelay: 100, closeDelay: 50 };

function mockViewport(rect: Partial<DOMRect>) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    width: 200,
    height: 80,
    top: 0,
    right: 200,
    bottom: 80,
    left: 0,
    toJSON: () => ({}),
    ...rect
  } as DOMRect);
}

describe('HoverCard', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens only after the open delay on focus', async () => {
    render(HoverCard, { props });

    const trigger = screen.getByRole('button', { name: 'Run 10428' });
    expect(screen.queryByRole('tooltip')).toBeNull();

    await fireEvent.focus(trigger);
    await tick();
    expect(screen.queryByRole('tooltip')).toBeNull();

    await vi.advanceTimersByTimeAsync(100);
    await tick();
    expect(screen.getByRole('tooltip')).toBeTruthy();
  });

  it('wires aria-describedby to the card while open', async () => {
    render(HoverCard, { props });

    const trigger = screen.getByRole('button', { name: 'Run 10428' });
    expect(trigger.getAttribute('aria-describedby')).toBeNull();

    await fireEvent.focus(trigger);
    await vi.advanceTimersByTimeAsync(100);
    await tick();

    const card = screen.getByRole('tooltip');
    expect(trigger.getAttribute('aria-describedby')).toBe(card.id);
    expect(screen.getByText('Three colour pairs drifted on the last run.')).toBeTruthy();
  });

  it('opens on pointer enter and closes after the close delay on leave', async () => {
    render(HoverCard, { props });

    const trigger = screen.getByRole('button', { name: 'Run 10428' });

    await fireEvent.pointerEnter(trigger);
    await vi.advanceTimersByTimeAsync(100);
    await tick();
    expect(screen.getByRole('tooltip')).toBeTruthy();

    await fireEvent.pointerLeave(trigger);
    await tick();
    expect(screen.getByRole('tooltip')).toBeTruthy();

    await vi.advanceTimersByTimeAsync(50);
    await tick();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('cancels a pending open when the pointer leaves early', async () => {
    render(HoverCard, { props });

    const trigger = screen.getByRole('button', { name: 'Run 10428' });

    await fireEvent.pointerEnter(trigger);
    await vi.advanceTimersByTimeAsync(40);
    await fireEvent.pointerLeave(trigger);
    await vi.advanceTimersByTimeAsync(200);
    await tick();

    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('closes at once on Escape', async () => {
    render(HoverCard, { props });

    const trigger = screen.getByRole('button', { name: 'Run 10428' });
    await fireEvent.focus(trigger);
    await vi.advanceTimersByTimeAsync(100);
    await tick();
    expect(screen.getByRole('tooltip')).toBeTruthy();

    await fireEvent.keyDown(window, { key: 'Escape' });
    await tick();

    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('flips to the opposite side when the preferred side has no room', async () => {
    mockViewport({ top: 1900, bottom: 1980 });

    render(HoverCard, { props });

    await fireEvent.focus(screen.getByRole('button', { name: 'Run 10428' }));
    await vi.advanceTimersByTimeAsync(100);
    await tick();

    expect(screen.getByRole('tooltip').getAttribute('data-placement')).toBe('top');
  });
});

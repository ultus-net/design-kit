import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SplitPane from './SplitPane.svelte';

const sidebar = createRawSnippet(() => ({
  render: () => '<p id="sidebar-content">Inbox</p>'
}));

const list = createRawSnippet(() => ({
  render: () => '<p id="list-content">Message one</p>'
}));

const detail = createRawSnippet(() => ({
  render: () => '<p id="detail-content">Reader body</p>'
}));

const props = {
  sidebarLabel: 'Folders',
  listLabel: 'Messages',
  detailLabel: 'Reader',
  sidebar,
  list,
  detail
};

function stubNarrow() {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: true,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {}
  }));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('SplitPane', () => {
  it('renders three labelled regions with their contents', () => {
    render(SplitPane, { props });

    expect(screen.getByRole('region', { name: 'Folders' }).textContent).toContain('Inbox');
    expect(screen.getByRole('region', { name: 'Messages' }).textContent).toContain('Message one');
    expect(screen.getByRole('region', { name: 'Reader' }).textContent).toContain('Reader body');
    expect(screen.getAllByRole('region')).toHaveLength(3);
  });

  it('shows one region in narrow mode, list first then detail', async () => {
    stubNarrow();
    const { container, rerender } = render(SplitPane, { props: { ...props, showDetail: false } });
    await tick();

    expect(screen.getByRole('region', { name: 'Messages' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Folders' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Reader' })).toBeNull();
    expect(container.querySelectorAll('.fw-split__pane')).toHaveLength(1);

    await rerender({ showDetail: true });
    await tick();

    expect(screen.getByRole('region', { name: 'Reader' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Messages' })).toBeNull();
    expect(container.querySelectorAll('.fw-split__pane')).toHaveLength(1);
  });

  it('gives the narrow detail a back control that calls onback', async () => {
    stubNarrow();
    const onback = vi.fn();
    render(SplitPane, { props: { ...props, showDetail: true, onback } });
    await tick();

    await fireEvent.click(screen.getByRole('button', { name: 'Back to list' }));

    expect(onback).toHaveBeenCalledTimes(1);
  });

  it('moves focus into the detail when it opens and back to the list when it closes', async () => {
    stubNarrow();
    const { rerender } = render(SplitPane, { props: { ...props, showDetail: false } });
    await tick();

    await rerender({ showDetail: true });
    await tick();
    await tick();
    expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Reader' }));

    await rerender({ showDetail: false });
    await tick();
    await tick();
    expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Messages' }));
  });

  it('renders one instance of each region id in both layouts', async () => {
    render(SplitPane, { props });
    expect(document.querySelectorAll('#sidebar-content')).toHaveLength(1);
    expect(document.querySelectorAll('#list-content')).toHaveLength(1);
    expect(document.querySelectorAll('#detail-content')).toHaveLength(1);
    cleanup();

    stubNarrow();
    render(SplitPane, { props: { ...props, showDetail: true } });
    await tick();

    expect(document.querySelectorAll('#sidebar-content')).toHaveLength(0);
    expect(document.querySelectorAll('#list-content')).toHaveLength(0);
    expect(document.querySelectorAll('#detail-content')).toHaveLength(1);
  });
});

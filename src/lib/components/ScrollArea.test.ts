import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import ScrollArea from './ScrollArea.svelte';

const body = createRawSnippet(() => ({
  render: () => '<div><p>Line one</p><p>Line two</p></div>'
}));

describe('ScrollArea', () => {
  it('names the region, renders its children and gives it a tab stop', () => {
    render(ScrollArea, { props: { label: 'Run log', children: body } });

    const region = screen.getByRole('region', { name: 'Run log' });

    expect(region.getAttribute('tabindex')).toBe('0');
    expect(region.classList.contains('fw-scrollarea__viewport')).toBe(true);
    expect(screen.getByText('Line one')).toBeTruthy();
    expect(screen.getByText('Line two')).toBeTruthy();
  });

  it('applies a max height when one is supplied', () => {
    render(ScrollArea, { props: { label: 'Run log', maxHeight: '12rem', children: body } });

    expect(screen.getByRole('region', { name: 'Run log' }).style.maxHeight).toBe('12rem');
  });

  it('takes keyboard focus so the scroll keys work', () => {
    render(ScrollArea, { props: { label: 'Run log', children: body } });

    const region = screen.getByRole('region', { name: 'Run log' });
    region.focus();

    expect(document.activeElement).toBe(region);
  });
});

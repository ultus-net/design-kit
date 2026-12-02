import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import Kbd from './Kbd.svelte';

const key = createRawSnippet(() => ({
  render: () => 'K'
}));

describe('Kbd', () => {
  it('renders its children inside a kbd element', () => {
    render(Kbd, { props: { children: key } });

    const cap = screen.getByText('K');

    expect(cap.tagName).toBe('KBD');
    expect(cap.classList.contains('fw-kbd')).toBe(true);
  });

  it('is not a tab stop', () => {
    render(Kbd, { props: { children: key } });

    const cap = screen.getByText('K') as HTMLElement;

    expect(cap.getAttribute('tabindex')).toBeNull();
    expect(cap.tabIndex).toBe(-1);
  });
});

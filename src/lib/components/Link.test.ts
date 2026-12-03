import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import Link from './Link.svelte';

const children = (value: string) => createRawSnippet(() => ({ render: () => value }));

describe('Link', () => {
  it('renders an anchor with the href and text', () => {
    render(Link, { props: { href: '/components', children: children('Components') } });

    const anchor = screen.getByRole('link', { name: 'Components' });
    expect(anchor.getAttribute('href')).toBe('/components');
    expect(anchor.getAttribute('target')).toBe(null);
    expect(anchor.getAttribute('rel')).toBe(null);
  });

  it('adds target and rel for an external link', () => {
    render(Link, {
      props: { href: 'https://example.com', external: true, children: children('Example') }
    });

    const anchor = screen.getByRole('link', { name: 'Example' });
    expect(anchor.getAttribute('target')).toBe('_blank');
    expect(anchor.getAttribute('rel')).toBe('noreferrer noopener');
  });

  it('forwards aria-current and the variant class', () => {
    render(Link, {
      props: {
        href: '/colours',
        variant: 'subtle',
        'aria-current': 'page',
        children: children('Colours')
      }
    });

    const anchor = screen.getByRole('link', { name: 'Colours' });
    expect(anchor.getAttribute('aria-current')).toBe('page');
    expect(anchor.classList.contains('fw-link--subtle')).toBe(true);
    expect(anchor.classList.contains('fw-link--default')).toBe(false);
  });
});

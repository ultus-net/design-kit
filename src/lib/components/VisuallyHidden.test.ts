import { render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import VisuallyHidden from './VisuallyHidden.svelte';

const children = (value: string) => createRawSnippet(() => ({ render: () => value }));

describe('VisuallyHidden', () => {
  it('renders the hidden text inside a span by default', () => {
    const { container } = render(VisuallyHidden, {
      props: { children: children('Skip to content') }
    });

    const element = container.firstElementChild;
    expect(element?.tagName).toBe('SPAN');
    expect(element?.classList.contains('fw-visually-hidden')).toBe(true);
    expect(element?.textContent).toBe('Skip to content');
  });

  it('can render a div for block-level hidden text', () => {
    const { container } = render(VisuallyHidden, {
      props: { tag: 'div', children: children('Section heading') }
    });

    const element = container.firstElementChild;
    expect(element?.tagName).toBe('DIV');
    expect(element?.classList.contains('fw-visually-hidden')).toBe(true);
  });

  it('hides the text visually without aria-hidden', () => {
    const { container } = render(VisuallyHidden, {
      props: { children: children('Status') }
    });

    const element = container.firstElementChild;
    expect(element?.getAttribute('aria-hidden')).toBe(null);
  });
});

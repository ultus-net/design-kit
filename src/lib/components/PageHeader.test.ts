import { createRawSnippet } from 'svelte';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import PageHeader from './PageHeader.svelte';
import gallerySource from '../../routes/examples/+page.svelte?raw';

const actions = createRawSnippet(() => ({
  render: () => '<button type="button">New order</button>'
}));

describe('PageHeader', () => {
  it('renders the eyebrow, the level-one title and the lede', () => {
    render(PageHeader, {
      props: { eyebrow: 'Examples', title: 'Composed pages', lede: 'Illustrative scenes.' }
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Composed pages' })).toBeTruthy();
    expect(screen.getByText('Examples')).toBeTruthy();
    expect(screen.getByText('Illustrative scenes.')).toBeTruthy();
  });

  it('renders an actions snippet and honours the heading level', () => {
    render(PageHeader, {
      props: { title: 'Orders', lede: 'A console.', level: 2, actions }
    });

    expect(screen.getByRole('heading', { level: 2, name: 'Orders' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'New order' })).toBeTruthy();
  });

  it('is the public import the examples gallery uses', () => {
    expect(gallerySource).toContain('$lib/components/PageHeader.svelte');
    expect(gallerySource).not.toContain('_PageHeader');
  });
});

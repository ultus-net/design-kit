import { createRawSnippet } from 'svelte';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import PageHeader from './PageHeader.svelte';

const actions = createRawSnippet(() => ({
  render: () => '<button type="button">New order</button>'
}));

const routeSources = import.meta.glob('../../routes/**/*.svelte', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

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

  it('is imported from the public path by every route that renders it', () => {
    const users = Object.entries(routeSources).filter(([, source]) =>
      source.includes('<PageHeader')
    );

    expect(users.length).toBeGreaterThan(0);
    for (const [file, source] of users) {
      expect(source, file).toContain("import PageHeader from '$lib/components/PageHeader.svelte'");
      expect(source, file).not.toMatch(/_PageHeader/);
    }
  });
});

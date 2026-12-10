import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import AppShell from './AppShell.svelte';
import shellSource from './AppShell.svelte?raw';

const brand = createRawSnippet(() => ({
  render: () => '<span>Brand</span>'
}));

const body = createRawSnippet(() => ({
  render: () => '<span>Content</span>'
}));

const section = createRawSnippet(() => ({
  render: () => '<a href="#queue" aria-current="location">Queue</a>'
}));

const narrowStart = shellSource.indexOf('@media (max-width: 767px)');
const narrowSource = narrowStart === -1 ? '' : shellSource.slice(narrowStart);

function cssBlock(source: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(source)?.[1] ?? '';
}

function fixedPxWidths(block: string): number[] {
  const declarations = /(?:^|[;\s])(?:min-|max-)?(?:width|inline-size)\s*:\s*(\d+(?:\.\d+)?)px/g;
  return [...block.matchAll(declarations)].map((match) => Number(match[1]));
}

describe('AppShell', () => {
  it('links the skip link to the main landmark', () => {
    render(AppShell, { props: { brand, children: body } });

    const skip = screen.getByRole('link', { name: 'Skip to content' });
    const main = screen.getByRole('main');

    expect(skip.getAttribute('href')).toBe('#fw-main');
    expect(main.id).toBe('fw-main');
    expect(main.textContent).toContain('Content');
  });

  it('labels the primary nav and renders the brand and actions', () => {
    const nav = createRawSnippet(() => ({
      render: () => '<a href="/docs">Docs</a>'
    }));
    const actions = createRawSnippet(() => ({
      render: () => '<button type="button">Sign out</button>'
    }));

    render(AppShell, { props: { brand, children: body, nav, actions } });

    const navigation = screen.getByRole('navigation', { name: 'Primary' });
    expect(navigation.textContent).toContain('Docs');
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeTruthy();
  });

  it('renders the sidebar as a labelled nav before the main landmark', () => {
    render(AppShell, {
      props: { brand, children: body, sidebar: section, sidebarLabel: 'Sections' }
    });

    const navigation = screen.getByRole('navigation', { name: 'Sections' });
    const main = screen.getByRole('main');

    expect(navigation.textContent).toContain('Queue');
    expect(navigation.querySelector('[aria-current="location"]')?.textContent).toBe('Queue');
    expect(
      navigation.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('stacks the sidebar above main below the shell breakpoint', () => {
    render(AppShell, { props: { brand, children: body, sidebar: section } });

    const navigation = screen.getByRole('navigation', { name: 'Sections' });
    const main = screen.getByRole('main');

    // jsdom evaluates no media queries, so the DOM order and the narrow source
    // rule are the observable signals that the stacked layout starts with the
    // sidebar.
    expect(
      navigation.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(narrowSource).not.toBe('');
    expect(cssBlock(narrowSource, '.fw-shell__body--with-sidebar')).toContain(
      'grid-template-columns: minmax(0, 1fr)'
    );
  });

  it('keeps the sidebar fluid so a narrow viewport cannot overflow', () => {
    const frame = cssBlock(shellSource, '.fw-shell__body--with-sidebar');
    const sidebar = cssBlock(shellSource, '.fw-shell__sidebar');

    expect(frame).toContain('grid-template-columns: minmax(0, 14rem) minmax(0, 1fr)');
    expect(fixedPxWidths(sidebar).filter((width) => width > 767)).toEqual([]);
  });

  it('omits the nav and sidebar when absent and applies the content height class', () => {
    const { container } = render(AppShell, {
      props: { brand, children: body, height: 'content' }
    });

    expect(container.querySelector('nav')).toBeNull();
    expect(container.querySelector('.fw-shell__body--with-sidebar')).toBeNull();
    // Height is layout-only and jsdom computes no layout, so the class is the
    // only observable signal that the content variant is applied.
    expect(container.querySelector('.fw-shell')?.classList.contains('fw-shell--content')).toBe(true);
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Gallery from './+page.svelte';
import Operations from './operations/+page.svelte';
import gallerySource from './+page.svelte?raw';
import operationsSource from './operations/+page.svelte?raw';

const componentsDir = resolve(process.cwd(), 'src/lib/components');
const indexSource = readFileSync(resolve(process.cwd(), 'src/lib/index.ts'), 'utf8');
const tokensSource = readFileSync(resolve(process.cwd(), 'src/lib/tokens/tokens.css'), 'utf8');

const exportedComponents = new Set(
  [...indexSource.matchAll(/from '\.\/components\/([^']+\.svelte)'/g)].map((match) => match[1])
);

const definedTokens = new Set(
  [...tokensSource.matchAll(/(--fw-[a-z0-9-]+)\s*:/g)].map((match) => match[1])
);

const pages = [
  { name: 'examples/+page.svelte', source: gallerySource },
  { name: 'examples/operations/+page.svelte', source: operationsSource }
];

function importedSpecifiers(source: string): string[] {
  const specifiers: string[] = [];
  for (const match of source.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)) {
    specifiers.push(match[1]);
  }
  return specifiers;
}

function isAllowedSpecifier(specifier: string): boolean {
  if (specifier === 'svelte') return true;
  if (specifier.startsWith('$app/')) return true;
  if (specifier.startsWith('$lib/tokens/')) return true;
  if (specifier.startsWith('$lib/components/') && specifier.endsWith('.svelte')) return true;
  return false;
}

describe('examples gallery', () => {
  it('renders the heading, the illustrative note and a link to Operations', () => {
    render(Gallery);

    expect(screen.getByRole('heading', { level: 1, name: 'Composed pages' })).toBeTruthy();
    expect(screen.getByText(/not exported/)).toBeTruthy();

    const link = screen.getByRole('link', { name: /Open the Operations scene/ });
    expect(link.getAttribute('href')).toBe('/examples/operations');
  });
});

describe('operations example', () => {
  it('renders the shell, key figures, queue, capacity and events', () => {
    const { container } = render(Operations);

    expect(screen.getByRole('heading', { level: 1, name: 'Operations' })).toBeTruthy();
    const main = screen.getByRole('main');
    expect(main.id).toBe('fw-main');
    expect(container.querySelector('main#fw-main')).toBe(main);
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeTruthy();
    expect(screen.getByRole('table', { name: 'Orders in flight' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Orders in flight' })).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Pick rate' })).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Pack rate' })).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Shift progress' })).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Recent operations events' })).toBeTruthy();
  });

  it('updates the stat window from the segmented control', async () => {
    render(Operations);

    expect(screen.getByText('42')).toBeTruthy();

    await fireEvent.click(screen.getByRole('radio', { name: 'Week' }));

    expect(screen.getByText('96')).toBeTruthy();
    expect(screen.queryByText('42')).toBeNull();
    expect(screen.getByText(/Showing this week/)).toBeTruthy();
  });

  it('pages the queue with local state', async () => {
    render(Operations);

    expect(screen.getByText('FW-1042')).toBeTruthy();
    expect(screen.queryByText('FW-1046')).toBeNull();

    await fireEvent.click(screen.getByRole('button', { name: 'Next page' }));

    expect(screen.getByText('FW-1046')).toBeTruthy();
    expect(screen.queryByText('FW-1042')).toBeNull();
  });
});

describe('examples source audit', () => {
  it.each(pages)('$name imports only public components and tokens', ({ name, source }) => {
    const specifiers = importedSpecifiers(source);
    expect(specifiers.length).toBeGreaterThan(0);

    for (const specifier of specifiers) {
      expect(isAllowedSpecifier(specifier), `${name} imports ${specifier}`).toBe(true);

      if (specifier.startsWith('$lib/components/')) {
        const file = specifier.slice('$lib/components/'.length);
        expect(() => readFileSync(resolve(componentsDir, file)), `${file} exists`).not.toThrow();
        expect(exportedComponents.has(file), `${file} is exported from src/lib/index.ts`).toBe(true);
      }
    }
  });

  it.each(pages)('$name uses no private selectors and no clock', ({ name, source }) => {
    expect(source, `${name} uses :global(`).not.toMatch(/:global\s*\(/);
    expect(source, `${name} uses new Date(`).not.toMatch(/new\s+Date\s*\(/);
    expect(source, `${name} uses Date.now(`).not.toMatch(/Date\s*\.\s*now\s*\(/);
  });

  it.each(pages)('$name references only defined tokens', ({ name, source }) => {
    const used = [...source.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((match) => match[1]);
    expect(used.length).toBeGreaterThan(0);

    for (const token of used) {
      expect(token.startsWith('--fw-'), `${name} references ${token}`).toBe(true);
      expect(definedTokens.has(token), `${name} references defined ${token}`).toBe(true);
    }
  });
});

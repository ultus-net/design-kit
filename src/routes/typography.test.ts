import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const appCss = readFileSync(join(process.cwd(), 'src/app.css'), 'utf8');

const pages = import.meta.glob('./**/+page.svelte', {
  eager: true,
  query: '?raw',
  import: 'default'
}) as Record<string, string>;

const isScene = (path: string) => /^\.\/examples\/[^/]+\/\+page\.svelte$/.test(path);

function cssBlock(source: string, selector: string): string {
  const escaped = selector
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\s+/g, '\\s+');
  return new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(source)?.[1] ?? '';
}

describe('kit page typography', () => {
  const kitPages = Object.entries(pages).filter(([path]) => !isScene(path));

  it('gives every kit page the shared header', () => {
    expect(kitPages.length).toBeGreaterThan(0);
    for (const [path, source] of kitPages) {
      expect(source, path).toContain('import PageHeader from');
    }
  });

  it('defines one heading scale', () => {
    expect(cssBlock(appCss, 'h2')).toContain('font-size: var(--fw-font-size-display-3)');
    expect(cssBlock(appCss, 'h2')).toContain('line-height: var(--fw-line-height-display-3)');
    expect(cssBlock(appCss, 'h3')).toContain('font-size: var(--fw-font-size-display-4)');
    expect(cssBlock(appCss, 'h3')).toContain('line-height: var(--fw-line-height-display-4)');
  });

  it('sets inline code on one ratio', () => {
    expect(cssBlock(appCss, 'code, pre')).toContain('font-size: 0.875em');
  });

  it('gives every kit page one frame and one rhythm', () => {
    expect(appCss).toContain(
      '--docs-page-gap: calc(var(--fw-space-5) + var(--fw-space-3))'
    );
    expect(cssBlock(appCss, '.page-head')).toContain(
      'margin-block-end: var(--docs-page-gap)'
    );
    expect(cssBlock(appCss, '.block')).toContain('margin-block-end: var(--docs-page-gap)');

    const prose = cssBlock(appCss, '.prose');
    expect(prose).toContain('max-width: 78ch');
    expect(prose).not.toContain('margin-inline');
    expect(appCss).not.toContain(':has(+ .prose)');
    expect(appCss).not.toContain('.page-head + .prose');

    for (const [path, source] of kitPages) {
      expect(source, path).not.toMatch(/\.block\s*\{/);
      expect(source, path).not.toContain('.block.active');
      expect(source, path).not.toContain('margin-inline: auto');
    }

    const examples = pages['./examples/+page.svelte'] ?? '';
    const gallery = cssBlock(examples, '.examples-grid');
    expect(gallery).toContain('grid-template-columns');
    expect(gallery).not.toContain('max-width');
    expect(gallery).not.toContain('margin-inline');
    expect(examples).not.toContain('examples-head');
  });
});

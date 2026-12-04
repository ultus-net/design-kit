import { describe, expect, it } from 'vitest';
import layout from './+layout.svelte?raw';

function cssBlock(source: string, selector: string): string {
  const escaped = selector
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\s+/g, '\\s+');
  return new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(source)?.[1] ?? '';
}

describe('docs layout', () => {
  it('anchors the navigation rail and centres the content block', () => {
    expect(cssBlock(layout, '.docs')).not.toContain('margin-inline: auto');
    expect(cssBlock(layout, '.docs__inner')).toContain(
      'max-width: var(--fw-breakpoint-design)'
    );
    expect(cssBlock(layout, '.docs__inner')).toContain('margin-inline: auto');
  });

  it('lets example scenes use the full width', () => {
    expect(cssBlock(layout, '.docs--scene .docs__content')).toContain('padding: 0');
  });

  it('gives every navigation item one box', () => {
    const link = cssBlock(layout, '.docs__nav a');
    expect(link).toContain('padding: var(--fw-space-2) var(--fw-space-3)');
    expect(link).not.toContain('border-left');

    const active = cssBlock(layout, ".docs__nav a[aria-current='page']");
    expect(active).toContain('box-shadow: inset 3px 0 0 var(--fw-accent)');
    expect(active).not.toContain('border-left');
  });
});

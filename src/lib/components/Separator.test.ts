import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Separator from './Separator.svelte';

describe('Separator', () => {
  it('is a horizontal separator by default', () => {
    render(Separator);

    const separator = screen.getByRole('separator');

    expect(separator.tagName).toBe('HR');
    expect(separator.getAttribute('aria-orientation')).toBe('horizontal');
  });

  it('draws a vertical rule when asked', () => {
    render(Separator, { props: { orientation: 'vertical' } });

    const separator = screen.getByRole('separator');

    expect(separator.getAttribute('aria-orientation')).toBe('vertical');
    expect(separator.classList.contains('fw-separator--vertical')).toBe(true);
  });

  it('drops the separator role and hides itself in decorative mode', () => {
    render(Separator, { props: { decorative: true } });

    expect(screen.queryByRole('separator')).toBeNull();

    const rule = document.querySelector('hr');
    expect(rule?.getAttribute('aria-hidden')).toBe('true');
  });
});

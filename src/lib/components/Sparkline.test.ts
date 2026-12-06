import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Sparkline from './Sparkline.svelte';

function line(container: HTMLElement) {
  const polyline = container.querySelector('polyline');
  if (!polyline) throw new Error('sparkline polyline is missing');
  return polyline;
}

describe('Sparkline', () => {
  it('names the image and draws one polyline', () => {
    const { container } = render(Sparkline, {
      props: { values: [1, 2, 3], label: 'Weekly orders' }
    });

    expect(screen.getByRole('img', { name: 'Weekly orders' })).toBeTruthy();
    expect(container.querySelectorAll('polyline')).toHaveLength(1);
  });

  it('maps the series onto the viewBox', () => {
    const { container } = render(Sparkline, {
      props: { values: [0, 5, 10], label: 'Trend', width: 100, height: 20 }
    });

    expect(line(container).getAttribute('points')).toBe('0,20 50,10 100,0');
  });

  it('draws a flat midline for a single value', () => {
    const { container } = render(Sparkline, {
      props: { values: [7], label: 'One', width: 100, height: 20 }
    });

    expect(line(container).getAttribute('points')).toBe('0,10 100,10');
  });

  it('draws a flat midline for an empty series', () => {
    const { container } = render(Sparkline, {
      props: { values: [], label: 'None', width: 100, height: 20 }
    });

    expect(line(container).getAttribute('points')).toBe('0,10 100,10');
  });

  it('drops non-finite values', () => {
    const { container } = render(Sparkline, {
      props: { values: [1, NaN, 3], label: 'Gaps', width: 100, height: 20 }
    });

    expect(line(container).getAttribute('points')).toBe('0,20 100,0');
  });
});

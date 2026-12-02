import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Meter from './Meter.svelte';

function stateOf(container: HTMLElement) {
  return container.querySelector('.fw-meter__fill')?.getAttribute('data-state');
}

describe('Meter', () => {
  it('exposes the meter role and its ARIA values', () => {
    render(Meter, { props: { label: 'Battery', value: 72, valueText: '72 percent' } });

    const meter = screen.getByRole('meter', { name: 'Battery' });

    expect(meter.getAttribute('aria-valuemin')).toBe('0');
    expect(meter.getAttribute('aria-valuemax')).toBe('100');
    expect(meter.getAttribute('aria-valuenow')).toBe('72');
    expect(meter.getAttribute('aria-valuetext')).toBe('72 percent');
  });

  it('clamps the value into a custom range', () => {
    const { container } = render(Meter, {
      props: { label: 'Queue', value: 140, min: 0, max: 50 }
    });

    const meter = screen.getByRole('meter', { name: 'Queue' });

    expect(meter.getAttribute('aria-valuemax')).toBe('50');
    expect(meter.getAttribute('aria-valuenow')).toBe('50');
    expect(stateOf(container)).toBeTruthy();
  });

  it('marks values good, mid and bad for a low optimum', () => {
    const good = render(Meter, {
      props: { label: 'Latency', value: 5, low: 20, high: 60, optimum: 0 }
    });
    expect(stateOf(good.container)).toBe('good');

    const mid = render(Meter, {
      props: { label: 'Latency mid', value: 40, low: 20, high: 60, optimum: 0 }
    });
    expect(stateOf(mid.container)).toBe('mid');

    const bad = render(Meter, {
      props: { label: 'Latency bad', value: 80, low: 20, high: 60, optimum: 0 }
    });
    expect(stateOf(bad.container)).toBe('bad');
  });

  it('marks values good, mid and bad for a high optimum', () => {
    const good = render(Meter, {
      props: { label: 'Battery', value: 80, low: 20, high: 60, optimum: 100 }
    });
    expect(stateOf(good.container)).toBe('good');

    const mid = render(Meter, {
      props: { label: 'Battery mid', value: 40, low: 20, high: 60, optimum: 100 }
    });
    expect(stateOf(mid.container)).toBe('mid');

    const bad = render(Meter, {
      props: { label: 'Battery bad', value: 5, low: 20, high: 60, optimum: 100 }
    });
    expect(stateOf(bad.container)).toBe('bad');
  });

  it('treats the band edges as inside the middle band', () => {
    const onLow = render(Meter, {
      props: { label: 'On low', value: 20, low: 20, high: 60, optimum: 0 }
    });
    expect(stateOf(onLow.container)).toBe('mid');

    const onHigh = render(Meter, {
      props: { label: 'On high', value: 60, low: 20, high: 60, optimum: 0 }
    });
    expect(stateOf(onHigh.container)).toBe('mid');
  });

  it('marks a value equal to the optimum as good at both ends', () => {
    const atLow = render(Meter, {
      props: { label: 'At low optimum', value: 0, low: 20, high: 60, optimum: 0 }
    });
    expect(stateOf(atLow.container)).toBe('good');

    const atHigh = render(Meter, {
      props: { label: 'At high optimum', value: 100, low: 20, high: 60, optimum: 100 }
    });
    expect(stateOf(atHigh.container)).toBe('good');
  });

  it('treats the whole low-to-high band as good for a middle optimum', () => {
    const good = render(Meter, {
      props: { label: 'Temperature', value: 40, low: 20, high: 60, optimum: 40 }
    });
    expect(stateOf(good.container)).toBe('good');

    const low = render(Meter, {
      props: { label: 'Temperature low', value: 5, low: 20, high: 60, optimum: 40 }
    });
    expect(stateOf(low.container)).toBe('bad');

    const high = render(Meter, {
      props: { label: 'Temperature high', value: 90, low: 20, high: 60, optimum: 40 }
    });
    expect(stateOf(high.container)).toBe('bad');
  });
});

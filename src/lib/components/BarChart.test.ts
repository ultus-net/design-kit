import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import BarChart from './BarChart.svelte';

function widths(container: HTMLElement): string[] {
  return [...container.querySelectorAll<HTMLElement>('.fw-bar-chart__bar')].map(
    (bar) => bar.style.width
  );
}

describe('BarChart', () => {
  it('renders a labelled group with one row per datum', () => {
    const { container } = render(BarChart, {
      props: {
        data: [
          { label: 'Mon', value: 4 },
          { label: 'Tue', value: 8 }
        ],
        label: 'Orders by day'
      }
    });

    expect(screen.getByRole('group', { name: 'Orders by day' })).toBeTruthy();
    expect(container.querySelectorAll('.fw-bar-chart__row')).toHaveLength(2);
    expect(screen.getByText('Mon')).toBeTruthy();
    expect(screen.getByText('Tue')).toBeTruthy();
    expect(screen.getByText('8')).toBeTruthy();
  });

  it('scales every width to the largest value', () => {
    const { container } = render(BarChart, {
      props: {
        data: [
          { label: 'A', value: 25 },
          { label: 'B', value: 50 },
          { label: 'C', value: 100 }
        ],
        label: 'Shares'
      }
    });

    expect(widths(container)).toEqual(['25%', '50%', '100%']);
  });

  it('rescales an explicit max', () => {
    const { container } = render(BarChart, {
      props: { data: [{ label: 'Used', value: 100 }], label: 'Capacity', max: 200 }
    });

    expect(widths(container)).toEqual(['50%']);
  });

  it('renders zero width rather than NaN for a zero ceiling', () => {
    const { container } = render(BarChart, {
      props: {
        data: [
          { label: 'Zero', value: 0 },
          { label: 'Negative', value: -5 }
        ],
        label: 'Empty'
      }
    });

    expect(widths(container)).toEqual(['0%', '0%']);
    expect(container.innerHTML).not.toContain('NaN');
  });

  it('prints a formatted value', () => {
    render(BarChart, {
      props: {
        data: [{ label: 'Orders', value: 4 }],
        label: 'Orders',
        format: (value) => `${value} orders`
      }
    });

    expect(screen.getByText('4 orders')).toBeTruthy();
  });
});

import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DescriptionList from './DescriptionList.svelte';

const items = [
  { term: 'Order', description: '10428' },
  { term: 'Status', description: 'Held for review' },
  { term: 'Carrier', description: 'Northwind Freight' }
];

describe('DescriptionList', () => {
  it('renders one term and one description per pair', () => {
    const { container } = render(DescriptionList, { props: { items } });

    expect(container.querySelector('dl')).toBeTruthy();
    expect(screen.getAllByRole('term')).toHaveLength(3);
    expect(screen.getAllByRole('definition')).toHaveLength(3);
    expect(screen.getByText('Held for review')).toBeTruthy();
  });

  it('keeps the term and description of a pair together', () => {
    const { container } = render(DescriptionList, { props: { items } });

    const firstRow = container.querySelector('.fw-desc__row');

    expect(firstRow?.querySelector('dt')?.textContent).toBe('Order');
    expect(firstRow?.querySelector('dd')?.textContent).toBe('10428');
  });

  it('wraps each pair in its own row holding one term and one description', () => {
    const { container } = render(DescriptionList, { props: { items } });

    const rows = container.querySelectorAll('dl > div');

    expect(rows).toHaveLength(3);
    for (const row of Array.from(rows)) {
      expect(row.querySelectorAll('dt')).toHaveLength(1);
      expect(row.querySelectorAll('dd')).toHaveLength(1);
    }
  });

  it('defaults to the stacked layout', () => {
    const { container } = render(DescriptionList, { props: { items } });

    expect(container.querySelector('.fw-desc')?.classList.contains('fw-desc--inline')).toBe(false);
  });

  it('applies the inline modifier', () => {
    const { container } = render(DescriptionList, { props: { items, layout: 'inline' } });

    expect(container.querySelector('.fw-desc')?.classList.contains('fw-desc--inline')).toBe(true);
  });
});

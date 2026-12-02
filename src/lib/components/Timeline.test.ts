import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Timeline from './Timeline.svelte';

const items = [
  { id: 'queued', title: 'Import queued', time: '10:42:01', body: '42 orders entered the queue.' },
  { id: 'held', title: 'Address check held three orders', time: '10:42:05' },
  { id: 'passed', title: 'Contrast gate passed' }
];

describe('Timeline', () => {
  it('renders one ordered item per event with the label as its name', () => {
    render(Timeline, { props: { items, label: 'Run history' } });

    const list = screen.getByRole('list', { name: 'Run history' });

    expect(list.tagName).toBe('OL');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('Import queued')).toBeTruthy();
  });

  it('renders the time in a time element', () => {
    const { container } = render(Timeline, { props: { items } });

    const times = Array.from(container.querySelectorAll('time'));

    expect(times).toHaveLength(2);
    expect(times[0].textContent).toBe('10:42:01');
  });

  it('hides the markers from assistive technology', () => {
    const { container } = render(Timeline, { props: { items } });

    const markers = container.querySelectorAll('.fw-timeline__marker');

    expect(markers).toHaveLength(3);
    for (const marker of Array.from(markers)) {
      expect(marker.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('omits the body when an item has none', () => {
    const { container } = render(Timeline, { props: { items } });

    expect(container.querySelectorAll('.fw-timeline__body')).toHaveLength(1);
  });
});

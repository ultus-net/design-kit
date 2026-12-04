import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Stepper from './Stepper.svelte';

const steps = [
  { id: 'details', label: 'Details' },
  { id: 'review', label: 'Review' },
  { id: 'confirm', label: 'Confirm' }
];

describe('Stepper', () => {
  it('renders one list item per step inside a labelled list', () => {
    render(Stepper, { props: { label: 'Checkout', steps, current: 'review' } });

    const list = screen.getByRole('list', { name: 'Checkout' });
    expect(list.tagName).toBe('OL');
    expect(list.querySelectorAll('li')).toHaveLength(3);
  });

  it('marks complete, current and upcoming steps', () => {
    const { container } = render(Stepper, {
      props: { label: 'Checkout', steps, current: 'review' }
    });

    const items = container.querySelectorAll('li');
    expect(items[0]?.getAttribute('data-status')).toBe('complete');
    expect(items[1]?.getAttribute('data-status')).toBe('current');
    expect(items[2]?.getAttribute('data-status')).toBe('upcoming');
  });

  it('sets aria-current on the current step only', () => {
    const { container } = render(Stepper, {
      props: { label: 'Checkout', steps, current: 'review' }
    });

    const current = container.querySelectorAll('[aria-current]');
    expect(current).toHaveLength(1);
    expect(current[0]?.getAttribute('aria-current')).toBe('step');
    expect(current[0]?.textContent).toContain('Review');
  });

  it('treats an unknown current id as all upcoming', () => {
    const { container } = render(Stepper, {
      props: { label: 'Checkout', steps, current: 'missing' }
    });

    const items = container.querySelectorAll('li');
    for (const item of items) {
      expect(item.getAttribute('data-status')).toBe('upcoming');
    }
    expect(container.querySelector('[aria-current]')).toBe(null);
  });

  it('applies the orientation modifier', () => {
    const { container } = render(Stepper, {
      props: { label: 'Checkout', steps, current: 'details', orientation: 'vertical' }
    });

    expect(container.firstElementChild?.classList.contains('fw-stepper--vertical')).toBe(true);
  });

  it('exposes the current position so the rail can fill up to its marker', () => {
    const { container } = render(Stepper, {
      props: { label: 'Checkout', steps, current: 'review' }
    });

    const list = container.firstElementChild as HTMLElement;
    expect(list.style.getPropertyValue('--fw-stepper-progress')).toBe('0.5');

    const unknown = render(Stepper, {
      props: { label: 'Checkout', steps, current: 'missing' }
    });
    expect(
      (unknown.container.firstElementChild as HTMLElement).style.getPropertyValue(
        '--fw-stepper-progress'
      )
    ).toBe('0');
  });
});

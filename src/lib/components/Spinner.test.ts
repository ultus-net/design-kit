import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Spinner from './Spinner.svelte';

describe('Spinner', () => {
  it('renders a status with the default label', () => {
    const { container } = render(Spinner);

    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy();
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy();
  });

  it('accepts a custom label', () => {
    render(Spinner, { props: { label: 'Saving changes' } });

    expect(screen.getByRole('status', { name: 'Saving changes' })).toBeTruthy();
  });

  it('defaults to the medium size and applies a size modifier', async () => {
    const { container, rerender } = render(Spinner);

    expect(container.firstElementChild?.classList.contains('fw-spinner--md')).toBe(true);

    await rerender({ size: 'lg' });
    expect(container.firstElementChild?.classList.contains('fw-spinner--lg')).toBe(true);
    expect(container.firstElementChild?.classList.contains('fw-spinner--md')).toBe(false);
  });
});

import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import SearchField from './SearchField.svelte';
import BoundFields from './binding.fixture.svelte';

describe('SearchField', () => {
  it('renders a searchbox associated with its label and hint', () => {
    render(SearchField, {
      props: { label: 'Find orders', hint: 'Enter an order ID', id: 'order-search' }
    });

    const input = screen.getByRole('searchbox', { name: 'Find orders' });
    const hint = screen.getByText('Enter an order ID');

    expect(input.getAttribute('id')).toBe('order-search');
    expect(input.getAttribute('aria-describedby')).toBe(hint.getAttribute('id'));
  });

  it('shows the clear control only when there is a value, then clears it', async () => {
    const onclear = vi.fn();
    render(SearchField, { props: { label: 'Search', onclear } });

    const input = screen.getByRole('searchbox') as HTMLInputElement;
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();

    await fireEvent.input(input, { target: { value: 'beta' } });
    expect(input.value).toBe('beta');

    const clear = screen.getByRole('button', { name: 'Clear search' });
    await fireEvent.click(clear);

    expect(input.value).toBe('');
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    expect(onclear).toHaveBeenCalledTimes(1);
  });

  it('reflects a clear and a typed value through a parent binding', async () => {
    render(BoundFields);

    const input = screen.getByRole('searchbox', { name: 'Bound search' }) as HTMLInputElement;
    expect(screen.getByTestId('query').textContent).toBe('alpha');

    await fireEvent.input(input, { target: { value: 'beta' } });
    expect(screen.getByTestId('query').textContent).toBe('beta');

    await fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input.value).toBe('');
    expect(screen.getByTestId('query').textContent).toBe('');
  });

  it('calls onsearch on Enter with the current value, and ignores other keys', async () => {
    const onsearch = vi.fn();
    render(SearchField, { props: { label: 'Find orders', onsearch } });

    const input = screen.getByRole('searchbox');

    await fireEvent.keyDown(input, { key: 'Enter' });
    expect(onsearch).toHaveBeenLastCalledWith('');

    await fireEvent.input(input, { target: { value: 'ORD-12345' } });
    await fireEvent.keyDown(input, { key: 'Enter' });
    expect(onsearch).toHaveBeenLastCalledWith('ORD-12345');
    expect(onsearch).toHaveBeenCalledTimes(2);

    await fireEvent.keyDown(input, { key: 'ArrowDown' });
    await fireEvent.keyDown(input, { key: 'Escape' });
    expect(onsearch).toHaveBeenCalledTimes(2);
  });

  it('keeps aria-describedby unique across two instances', () => {
    render(SearchField, { props: { label: 'First search', hint: 'First hint' } });
    render(SearchField, { props: { label: 'Second search', hint: 'Second hint' } });

    const first = screen.getByRole('searchbox', { name: 'First search' });
    const second = screen.getByRole('searchbox', { name: 'Second search' });

    expect(first.getAttribute('aria-describedby')).toBeTruthy();
    expect(second.getAttribute('aria-describedby')).toBeTruthy();
    expect(first.getAttribute('aria-describedby')).not.toBe(
      second.getAttribute('aria-describedby')
    );
  });
});

import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import MoneyInput from './MoneyInput.svelte';
import MoneyBinding from './money-binding.fixture.svelte';

describe('MoneyInput', () => {
  it('renders a locale-formatted amount from minor units', () => {
    render(MoneyInput, {
      props: { label: 'Deal value', value: 123456, currency: 'USD', locale: 'en-US' }
    });

    const control = screen.getByRole('textbox', { name: 'Deal value' }) as HTMLInputElement;

    expect(control.value).toBe('$1,234.56');
  });

  it('renders a zero-decimal currency without decimals', () => {
    render(MoneyInput, {
      props: { label: 'Deal value', value: 123456, currency: 'JPY', locale: 'en-US' }
    });

    const control = screen.getByRole('textbox', { name: 'Deal value' }) as HTMLInputElement;

    expect(control.value).toBe('¥123,456');
  });

  it('commits a valid edit as minor units and reports it', async () => {
    const oninput = vi.fn();
    const onchange = vi.fn();
    render(MoneyInput, {
      props: { label: 'Deal value', value: 0, currency: 'USD', locale: 'en-US', oninput, onchange }
    });

    const control = screen.getByRole('textbox', { name: 'Deal value' }) as HTMLInputElement;

    await fireEvent.input(control, { target: { value: '1,234.56' } });
    expect(oninput).toHaveBeenLastCalledWith(123456);

    await fireEvent.change(control);
    expect(onchange).toHaveBeenLastCalledWith(123456);
    expect(control.value).toBe('$1,234.56');
  });

  it('rejects invalid input with a visible error and keeps the previous value', async () => {
    render(MoneyBinding);

    const control = screen.getByRole('textbox', { name: 'Deal value' }) as HTMLInputElement;
    expect(screen.getByTestId('amount').textContent).toBe('123456');

    await fireEvent.input(control, { target: { value: '1.234' } });

    expect(screen.getByText('Use at most 2 decimal places.')).toBeTruthy();
    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByTestId('amount').textContent).toBe('123456');

    await fireEvent.change(control);

    expect(control.value).toBe('$1,234.56');
    expect(screen.getByTestId('amount').textContent).toBe('123456');
  });

  it('keeps an invalid draft until change and never emits onchange for it', async () => {
    const onchange = vi.fn();
    render(MoneyInput, {
      props: { label: 'Deal value', value: 123456, currency: 'USD', locale: 'en-US', onchange }
    });

    const control = screen.getByRole('textbox', { name: 'Deal value' }) as HTMLInputElement;

    await fireEvent.input(control, { target: { value: 'abc' } });

    expect(control.value).toBe('abc');
    expect(screen.getByText('Enter a valid amount.')).toBeTruthy();

    await fireEvent.change(control);

    expect(onchange).not.toHaveBeenCalled();
    expect(control.value).toBe('$1,234.56');
  });

  it('rejects a negative amount rather than coercing it', async () => {
    render(MoneyInput, {
      props: { label: 'Deal value', value: 1000, currency: 'USD', locale: 'en-US' }
    });

    const control = screen.getByRole('textbox', { name: 'Deal value' }) as HTMLInputElement;

    await fireEvent.input(control, { target: { value: '-5.00' } });

    expect(screen.getByText('Amount cannot be negative.')).toBeTruthy();
  });

  it('reformats the displayed amount when the currency switches', async () => {
    render(MoneyBinding);

    const control = screen.getByRole('textbox', { name: 'Deal value' }) as HTMLInputElement;
    const currency = screen.getByLabelText('Currency') as HTMLSelectElement;

    await fireEvent.change(currency, { target: { value: 'JPY' } });
    await tick();

    expect(screen.getByTestId('currency').textContent).toBe('JPY');
    expect(control.value).toBe('¥123,456');
  });
});

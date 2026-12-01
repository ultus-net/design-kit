import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import NumberInput from './NumberInput.svelte';

describe('NumberInput', () => {
  it('takes its accessible name from the label and forwards the bounds', () => {
    render(NumberInput, {
      props: { label: 'Retries', value: 3, min: 1, max: 10, step: 1 }
    });

    const control = screen.getByRole('spinbutton', { name: 'Retries' });

    expect(control.getAttribute('min')).toBe('1');
    expect(control.getAttribute('max')).toBe('10');
    expect(control.getAttribute('step')).toBe('1');
    expect((control as HTMLInputElement).value).toBe('3');
  });

  it('steps up and clamps at the maximum', async () => {
    render(NumberInput, { props: { label: 'Retries', value: 9, min: 1, max: 10 } });

    const control = screen.getByRole('spinbutton', { name: 'Retries' }) as HTMLInputElement;
    const increase = screen.getByRole('button', { name: 'Increase Retries' });

    await fireEvent.click(increase);
    await tick();

    expect(control.value).toBe('10');
    expect((increase as HTMLButtonElement).disabled).toBe(true);

    await fireEvent.click(increase);
    await tick();

    expect(control.value).toBe('10');
  });

  it('steps down and clamps at the minimum', async () => {
    render(NumberInput, { props: { label: 'Retries', value: 2, min: 1, max: 10 } });

    const control = screen.getByRole('spinbutton', { name: 'Retries' }) as HTMLInputElement;
    const decrease = screen.getByRole('button', { name: 'Decrease Retries' });

    await fireEvent.click(decrease);
    await fireEvent.click(decrease);
    await tick();

    expect(control.value).toBe('1');
    expect((decrease as HTMLButtonElement).disabled).toBe(true);
  });

  it('clamps a typed out-of-range value on change', async () => {
    render(NumberInput, { props: { label: 'Retries', value: 5, min: 1, max: 10 } });

    const control = screen.getByRole('spinbutton', { name: 'Retries' }) as HTMLInputElement;

    await fireEvent.input(control, { target: { value: '42' } });
    await fireEvent.change(control);
    await tick();

    expect(control.value).toBe('10');
  });

  it('blocks both the buttons and the input when disabled', async () => {
    render(NumberInput, { props: { label: 'Retries', value: 5, disabled: true } });

    const control = screen.getByRole('spinbutton', { name: 'Retries' }) as HTMLInputElement;
    const increase = screen.getByRole('button', { name: 'Increase Retries' }) as HTMLButtonElement;
    const decrease = screen.getByRole('button', { name: 'Decrease Retries' }) as HTMLButtonElement;

    expect(control.disabled).toBe(true);
    expect(increase.disabled).toBe(true);
    expect(decrease.disabled).toBe(true);

    await fireEvent.click(increase);
    await tick();

    expect(control.value).toBe('5');
  });
});

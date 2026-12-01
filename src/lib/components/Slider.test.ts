import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import Slider from './Slider.svelte';

describe('Slider', () => {
  it('takes its accessible name from the label and forwards the range attributes', () => {
    render(Slider, {
      props: { label: 'Signal weight', min: 10, max: 90, step: 5, value: 50 }
    });

    const control = screen.getByRole('slider', { name: 'Signal weight' });

    expect(control.getAttribute('min')).toBe('10');
    expect(control.getAttribute('max')).toBe('90');
    expect(control.getAttribute('step')).toBe('5');
    expect((control as HTMLInputElement).value).toBe('50');
  });

  it('moves the bound value and the readout together', async () => {
    render(Slider, {
      props: { label: 'Signal weight', value: 20, showValue: true }
    });

    expect(screen.getByText('20')).toBeTruthy();

    const control = screen.getByRole('slider', { name: 'Signal weight' });
    await fireEvent.input(control, { target: { value: '35' } });
    await tick();

    expect((control as HTMLInputElement).value).toBe('35');
    expect(screen.getByText('35')).toBeTruthy();
  });

  it('formats the readout when a formatter is supplied', () => {
    render(Slider, {
      props: {
        label: 'Signal weight',
        value: 40,
        showValue: true,
        formatValue: (value: number) => `${value}%`
      }
    });

    expect(screen.getByText('40%')).toBeTruthy();
  });

  it('wires hint and error to the control and marks it invalid', () => {
    render(Slider, {
      props: { label: 'Signal weight', hint: 'Ten to ninety.', error: 'Out of range.' }
    });

    const control = screen.getByRole('slider', { name: 'Signal weight' });
    const hint = screen.getByText('Ten to ninety.');
    const error = screen.getByText('Out of range.');

    expect(control.getAttribute('aria-describedby')).toBe(`${hint.id} ${error.id}`);
    expect(control.getAttribute('aria-invalid')).toBe('true');
  });

  it('forwards the disabled state', () => {
    render(Slider, { props: { label: 'Signal weight', disabled: true } });

    expect((screen.getByRole('slider', { name: 'Signal weight' }) as HTMLInputElement).disabled).toBe(
      true
    );
  });
});

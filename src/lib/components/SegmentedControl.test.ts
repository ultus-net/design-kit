import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import SegmentedControl from './SegmentedControl.svelte';

const options = [
  { value: 'compact', label: 'Compact' },
  { value: 'default', label: 'Default' },
  { value: 'roomy', label: 'Roomy' }
];

describe('SegmentedControl', () => {
  it('names the group from the label and checks one option', () => {
    render(SegmentedControl, { props: { label: 'Density', options, value: 'default' } });

    const group = screen.getByRole('radiogroup', { name: 'Density' });
    const radios = screen.getAllByRole('radio');

    expect(group).toBeTruthy();
    expect(radios).toHaveLength(3);
    expect(screen.getByRole('radio', { name: 'Default' }).getAttribute('aria-checked')).toBe(
      'true'
    );
    expect(screen.getByRole('radio', { name: 'Compact' }).getAttribute('aria-checked')).toBe(
      'false'
    );
  });

  it('moves and selects with the arrow keys', async () => {
    render(SegmentedControl, { props: { label: 'Density', options, value: 'compact' } });

    const compact = screen.getByRole('radio', { name: 'Compact' });
    compact.focus();

    await fireEvent.keyDown(compact, { key: 'ArrowRight' });
    await tick();

    const standard = screen.getByRole('radio', { name: 'Default' });
    expect(standard.getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(standard);

    await fireEvent.keyDown(standard, { key: 'ArrowLeft' });
    await tick();

    expect(screen.getByRole('radio', { name: 'Compact' }).getAttribute('aria-checked')).toBe(
      'true'
    );
  });

  it('jumps to the ends with Home and End', async () => {
    render(SegmentedControl, { props: { label: 'Density', options, value: 'default' } });

    const standard = screen.getByRole('radio', { name: 'Default' });
    standard.focus();

    await fireEvent.keyDown(standard, { key: 'End' });
    await tick();

    expect(screen.getByRole('radio', { name: 'Roomy' }).getAttribute('aria-checked')).toBe('true');

    await fireEvent.keyDown(screen.getByRole('radio', { name: 'Roomy' }), { key: 'Home' });
    await tick();

    expect(screen.getByRole('radio', { name: 'Compact' }).getAttribute('aria-checked')).toBe(
      'true'
    );
  });

  it('carries the value into a form through a hidden input', () => {
    render(SegmentedControl, {
      props: { label: 'Density', options, value: 'roomy', name: 'density' }
    });

    const hidden = document.querySelector<HTMLInputElement>('input[type="hidden"]');

    expect(hidden?.name).toBe('density');
    expect(hidden?.value).toBe('roomy');
  });

  it('skips a disabled option when moving', async () => {    const withDisabled = [
      { value: 'compact', label: 'Compact' },
      { value: 'default', label: 'Default', disabled: true },
      { value: 'roomy', label: 'Roomy' }
    ];

    render(SegmentedControl, { props: { label: 'Density', options: withDisabled, value: 'compact' } });

    const compact = screen.getByRole('radio', { name: 'Compact' });
    compact.focus();

    await fireEvent.keyDown(compact, { key: 'ArrowRight' });
    await tick();

    expect(screen.getByRole('radio', { name: 'Roomy' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('radio', { name: 'Default' })).toHaveProperty('disabled', true);
  });

  it('never gives the roving tab stop to a disabled selected value', () => {
    const withDisabled = [
      { value: 'compact', label: 'Compact' },
      { value: 'default', label: 'Default', disabled: true },
      { value: 'roomy', label: 'Roomy' }
    ];

    render(SegmentedControl, {
      props: { label: 'Density', options: withDisabled, value: 'default' }
    });

    const disabled = screen.getByRole('radio', { name: 'Default' });
    const firstEnabled = screen.getByRole('radio', { name: 'Compact' });

    expect(disabled.getAttribute('tabindex')).toBe('-1');
    expect(firstEnabled.getAttribute('tabindex')).toBe('0');
  });

  it('selects on click and reports the change', async () => {
    let changes = 0;
    render(SegmentedControl, {
      props: {
        label: 'Density',
        options,
        value: 'compact',
        onchange: () => (changes += 1)
      }
    });

    await fireEvent.click(screen.getByRole('radio', { name: 'Roomy' }));
    await tick();

    expect(screen.getByRole('radio', { name: 'Roomy' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('radio', { name: 'Compact' }).getAttribute('aria-checked')).toBe(
      'false'
    );
    expect(changes).toBe(1);
  });
});

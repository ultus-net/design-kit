import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import DatePicker from './DatePicker.svelte';
import { toIsoDate } from './calendar-model';

function renderPicker(props: Record<string, unknown> = {}) {
  return render(DatePicker, {
    props: { label: 'Delivery date', value: '2026-12-03', ...props }
  });
}

async function openCalendar() {
  await fireEvent.click(screen.getByRole('button', { name: 'Choose date' }));
  return screen.getByRole('grid', { name: 'Delivery date calendar' });
}

function tabStopIso(): string | null {
  return (
    document.querySelector<HTMLButtonElement>('.fw-calendar__day[tabindex="0"]')?.dataset.iso ?? null
  );
}

function todayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

describe('DatePicker', () => {
  it('renders a labelled field and opens the calendar', async () => {
    renderPicker();

    const input = screen.getByLabelText('Delivery date') as HTMLInputElement;
    const trigger = screen.getByRole('button', { name: 'Choose date' });

    expect(input.value).toBe('2026-12-03');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    await fireEvent.click(trigger);

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const grid = screen.getByRole('grid', { name: 'Delivery date calendar' });
    expect(grid.querySelectorAll('[role="gridcell"]')).toHaveLength(42);
  });

  it('sets the value when a valid date is typed', async () => {
    const onSelect = vi.fn();
    renderPicker({ onSelect });

    const input = screen.getByLabelText('Delivery date');
    await fireEvent.input(input, { target: { value: '2026-12-05' } });

    expect(onSelect).toHaveBeenCalledWith('2026-12-05');

    await openCalendar();
    expect(tabStopIso()).toBe('2026-12-05');
    expect(
      document
        .querySelector('.fw-calendar__day[data-iso="2026-12-05"]')
        ?.parentElement?.getAttribute('aria-selected')
    ).toBe('true');
  });

  it('rejects an unparseable entry on blur without changing the value', async () => {
    const onSelect = vi.fn();
    renderPicker({ onSelect });

    const input = screen.getByLabelText('Delivery date');
    await fireEvent.input(input, { target: { value: 'next friday' } });
    await fireEvent.blur(input);

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByText('Enter a date as YYYY-MM-DD.')).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBe('true');

    await openCalendar();
    expect(tabStopIso()).toBe('2026-12-03');
  });

  it('shows the same error on Enter and keeps the value', async () => {
    const onSelect = vi.fn();
    renderPicker({ onSelect });

    const input = screen.getByLabelText('Delivery date');
    await fireEvent.input(input, { target: { value: '2026-13-01' } });
    await fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByText('Enter a date as YYYY-MM-DD.')).toBeTruthy();

    await openCalendar();
    expect(tabStopIso()).toBe('2026-12-03');
  });

  it('clears the value when the field is emptied', async () => {
    const onSelect = vi.fn();
    renderPicker({ onSelect });

    const input = screen.getByLabelText('Delivery date');
    await fireEvent.input(input, { target: { value: '2026-12-05' } });
    await fireEvent.input(input, { target: { value: '' } });
    await fireEvent.blur(input);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Enter a date as YYYY-MM-DD.')).toBeNull();

    await openCalendar();
    expect(tabStopIso()).toBe(todayIso());
    expect(document.querySelector('[role="gridcell"][aria-selected="true"]')).toBeNull();
  });

  it('rejects a date outside the bounds', async () => {
    const onSelect = vi.fn();
    renderPicker({ onSelect, min: '2026-12-10', max: '2026-12-20' });

    const input = screen.getByLabelText('Delivery date');
    await fireEvent.input(input, { target: { value: '2026-12-05' } });
    await fireEvent.blur(input);

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByText('Choose a date within the allowed range.')).toBeTruthy();
  });

  it('selects a day, closes the calendar and returns focus to the input', async () => {
    const onSelect = vi.fn();
    renderPicker({ onSelect });

    const input = screen.getByLabelText('Delivery date') as HTMLInputElement;
    await fireEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await fireEvent.click(screen.getByRole('button', { name: 'Friday 4 December 2026' }));
    await tick();
    await tick();

    expect(onSelect).toHaveBeenCalledWith('2026-12-04');
    expect(input.value).toBe('2026-12-04');
    expect(screen.queryByRole('grid')).toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it('closes on Escape and returns focus to the input', async () => {
    renderPicker();

    const input = screen.getByLabelText('Delivery date');
    await fireEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    const grid = screen.getByRole('grid', { name: 'Delivery date calendar' });

    await fireEvent.keyDown(grid, { key: 'Escape' });
    await tick();
    await tick();

    expect(screen.queryByRole('grid')).toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it('forwards the bounds to the calendar', async () => {
    renderPicker({ min: '2026-12-10', max: '2026-12-20' });

    await fireEvent.click(screen.getByRole('button', { name: 'Choose date' }));

    const early = screen.getByRole('button', {
      name: 'Wednesday 9 December 2026'
    }) as HTMLButtonElement;

    expect(early.disabled).toBe(true);
  });

  it('follows a value set by the parent after mount', async () => {
    const { rerender } = renderPicker();
    const input = screen.getByLabelText('Delivery date') as HTMLInputElement;

    await rerender({ value: '2027-02-10' });
    await tick();

    expect(input.value).toBe('2027-02-10');
  });
});

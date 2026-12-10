import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import DateRangePicker from './DateRangePicker.svelte';

function renderPicker(props: Record<string, unknown> = {}) {
  return render(DateRangePicker, {
    props: { label: 'Reporting period', value: { start: '2026-12-10', end: null }, ...props }
  });
}

async function openCalendar() {
  await fireEvent.click(screen.getByRole('button', { name: 'Choose dates' }));
  return screen.getByRole('grid', { name: 'Reporting period calendar' });
}

function cell(iso: string): HTMLElement | null {
  return (
    document.querySelector<HTMLButtonElement>(`.fw-calendar__day[data-iso="${iso}"]`)
      ?.parentElement ?? null
  );
}

function tabStopIso(): string | null {
  return (
    document.querySelector<HTMLButtonElement>('.fw-calendar__day[tabindex="0"]')?.dataset.iso ?? null
  );
}

describe('DateRangePicker', () => {
  it('renders the current range and opens the calendar', async () => {
    renderPicker({ value: { start: '2026-12-10', end: '2026-12-14' } });

    expect(screen.getByText('Thursday 10 December 2026 to Monday 14 December 2026')).toBeTruthy();

    const trigger = screen.getByRole('button', { name: 'Choose dates' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    await fireEvent.click(trigger);

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const grid = screen.getByRole('grid', { name: 'Reporting period calendar' });
    expect(grid.querySelectorAll('[role="gridcell"]')).toHaveLength(42);
  });

  it('sets the start on the first click and clears the end', async () => {
    const onSelect = vi.fn();
    renderPicker({ value: { start: '2026-12-10', end: '2026-12-14' }, onSelect });

    await openCalendar();
    await fireEvent.click(screen.getByRole('button', { name: 'Sunday 20 December 2026' }));

    expect(onSelect).toHaveBeenLastCalledWith({ start: '2026-12-20', end: null });
    expect(screen.getByText('From Sunday 20 December 2026')).toBeTruthy();
    expect(screen.queryByRole('grid')).not.toBeNull();
    expect(cell('2026-12-20')?.getAttribute('aria-selected')).toBe('true');
    expect(cell('2026-12-10')?.getAttribute('aria-selected')).toBe('false');
    expect(cell('2026-12-11')?.classList.contains('fw-calendar__cell--in-range')).toBe(false);
  });

  it('sets the end on the second click, closes and returns focus', async () => {
    const onSelect = vi.fn();
    renderPicker({ value: { start: '2026-12-10', end: null }, onSelect });

    const trigger = screen.getByRole('button', { name: 'Choose dates' });
    await openCalendar();
    await fireEvent.click(screen.getByRole('button', { name: 'Monday 14 December 2026' }));
    await tick();
    await tick();

    expect(onSelect).toHaveBeenLastCalledWith({ start: '2026-12-10', end: '2026-12-14' });
    expect(screen.queryByRole('grid')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('highlights both endpoints and the days between', async () => {
    renderPicker({ value: { start: '2026-12-10', end: '2026-12-14' } });

    await openCalendar();

    expect(cell('2026-12-10')?.getAttribute('aria-selected')).toBe('true');
    expect(cell('2026-12-14')?.getAttribute('aria-selected')).toBe('true');

    for (const iso of ['2026-12-11', '2026-12-12', '2026-12-13']) {
      expect(cell(iso)?.classList.contains('fw-calendar__cell--in-range'), iso).toBe(true);
    }

    expect(cell('2026-12-10')?.classList.contains('fw-calendar__cell--in-range')).toBe(false);
    expect(cell('2026-12-14')?.classList.contains('fw-calendar__cell--in-range')).toBe(false);
    expect(cell('2026-12-09')?.classList.contains('fw-calendar__cell--in-range')).toBe(false);
    expect(cell('2026-12-15')?.classList.contains('fw-calendar__cell--in-range')).toBe(false);
  });

  it('reorders a click before the start', async () => {
    const onSelect = vi.fn();
    renderPicker({ value: { start: '2026-12-10', end: null }, onSelect });

    await openCalendar();
    await fireEvent.click(screen.getByRole('button', { name: 'Saturday 5 December 2026' }));
    await tick();
    await tick();

    expect(onSelect).toHaveBeenLastCalledWith({ start: '2026-12-05', end: '2026-12-10' });
    expect(screen.getByText('Saturday 5 December 2026 to Thursday 10 December 2026')).toBeTruthy();
    expect(screen.queryByRole('grid')).toBeNull();
  });

  it('clear empties the range, closes the calendar and returns focus', async () => {
    const onSelect = vi.fn();
    renderPicker({ value: { start: '2026-12-10', end: '2026-12-14' }, onSelect });

    const trigger = screen.getByRole('button', { name: 'Choose dates' });
    await openCalendar();
    await fireEvent.click(screen.getByRole('button', { name: 'Clear Reporting period' }));
    await tick();
    await tick();

    expect(onSelect).toHaveBeenLastCalledWith({ start: null, end: null });
    expect(screen.getByText('No dates selected')).toBeTruthy();
    expect(screen.queryByRole('grid')).toBeNull();
    expect(document.activeElement).toBe(trigger);

    const clear = screen.getByRole('button', {
      name: 'Clear Reporting period'
    }) as HTMLButtonElement;
    expect(clear.disabled).toBe(true);

    await openCalendar();
    expect(document.querySelector('[role="gridcell"][aria-selected="true"]')).toBeNull();
    expect(document.querySelector('.fw-calendar__cell--in-range')).toBeNull();
  });

  it('treats a repeated day as a one-day range', async () => {
    const onSelect = vi.fn();
    renderPicker({ value: { start: null, end: null }, onSelect });

    await openCalendar();
    await fireEvent.click(screen.getByRole('button', { name: 'Thursday 10 December 2026' }));
    await fireEvent.click(screen.getByRole('button', { name: 'Thursday 10 December 2026' }));
    await tick();
    await tick();

    expect(onSelect).toHaveBeenLastCalledWith({ start: '2026-12-10', end: '2026-12-10' });
    expect(screen.getByText('Thursday 10 December 2026')).toBeTruthy();
    expect(screen.queryByRole('grid')).toBeNull();
  });

  it('disables days outside the min and max bounds', async () => {
    renderPicker({
      value: { start: '2026-12-10', end: null },
      min: '2026-12-10',
      max: '2026-12-20'
    });

    await openCalendar();
    const day = (iso: string) =>
      document.querySelector<HTMLButtonElement>(`.fw-calendar__day[data-iso="${iso}"]`);

    expect(day('2026-12-09')?.disabled).toBe(true);
    expect(day('2026-12-10')?.disabled).toBe(false);
    expect(day('2026-12-20')?.disabled).toBe(false);
    expect(day('2026-12-21')?.disabled).toBe(true);

    await fireEvent.click(day('2026-12-21') as HTMLButtonElement);
    expect(screen.getByText('From Thursday 10 December 2026')).toBeTruthy();
  });

  it('moves the tab stop with the arrow keys and closes on Escape', async () => {
    renderPicker({ value: { start: '2026-12-10', end: null } });

    const trigger = screen.getByRole('button', { name: 'Choose dates' });
    const grid = await openCalendar();

    expect(tabStopIso()).toBe('2026-12-10');
    await fireEvent.keyDown(grid, { key: 'ArrowRight' });
    await tick();
    expect(tabStopIso()).toBe('2026-12-11');

    await fireEvent.keyDown(grid, { key: 'Escape' });
    await tick();
    await tick();

    expect(screen.queryByRole('grid')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('follows a range set by the parent after mount', async () => {
    const { rerender } = renderPicker({ value: { start: '2026-12-10', end: null } });

    await rerender({ value: { start: '2027-02-10', end: '2027-02-12' } });
    await tick();

    expect(screen.getByText('Wednesday 10 February 2027 to Friday 12 February 2027')).toBeTruthy();

    await openCalendar();
    expect(screen.getByText('February 2027')).toBeTruthy();
    expect(tabStopIso()).toBe('2027-02-10');
  });
});

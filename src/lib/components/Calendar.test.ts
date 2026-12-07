import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import Calendar from './Calendar.svelte';

function tabStop(container: HTMLElement): HTMLButtonElement | null {
  return container.querySelector<HTMLButtonElement>('.fw-calendar__day[tabindex="0"]');
}

function renderCalendar(props: Record<string, unknown> = {}) {
  return render(Calendar, {
    props: { label: 'Delivery date', value: '2026-12-03', ...props }
  });
}

describe('Calendar', () => {
  it('renders a labelled six-week grid with the selected day as the tab stop', () => {
    const { container } = renderCalendar();

    const grid = screen.getByRole('grid', { name: 'Delivery date' });

    expect(grid.tagName).toBe('TABLE');
    expect(screen.getAllByRole('gridcell')).toHaveLength(42);
    expect(container.querySelectorAll('.fw-calendar__day[tabindex="0"]')).toHaveLength(1);
    expect(tabStop(container)?.getAttribute('data-iso')).toBe('2026-12-03');
    expect(screen.getByText('December 2026')).toBeTruthy();
  });

  it('follows a value set by the parent after mount', async () => {
    const { container, rerender } = renderCalendar();

    await rerender({ value: '2027-02-10' });
    await tick();

    expect(screen.getByText('February 2027')).toBeTruthy();
    expect(tabStop(container)?.getAttribute('data-iso')).toBe('2027-02-10');
  });

  it('names the weekday column headers', () => {
    const { container } = renderCalendar();
    const headers = container.querySelectorAll('th[scope="col"]');

    expect(headers).toHaveLength(7);
    expect(headers[0].querySelector('abbr')?.getAttribute('title')).toBe('Monday');
    expect(headers[6].querySelector('abbr')?.getAttribute('title')).toBe('Sunday');
  });

  it('selects a day on click and moves the selected cell', async () => {
    const onSelect = vi.fn();
    const { container } = renderCalendar({ onSelect });

    await fireEvent.click(screen.getByRole('button', { name: 'Friday 4 December 2026' }));

    expect(onSelect).toHaveBeenCalledWith('2026-12-04');
    const selected = container.querySelector('[role="gridcell"][aria-selected="true"]');
    expect(selected?.textContent?.trim()).toBe('4');
    expect(tabStop(container)?.getAttribute('data-iso')).toBe('2026-12-04');
  });

  it('keeps value-driven selection when no range props are set', () => {
    const { container } = renderCalendar({ value: '2026-12-03' });

    const selected = [...container.querySelectorAll('[role="gridcell"][aria-selected="true"]')];
    expect(selected.map((cell) => cell.textContent?.trim())).toEqual(['3']);
    expect(container.querySelectorAll('.fw-calendar__cell--in-range')).toHaveLength(0);
  });

  it('marks both range endpoints as selected and highlights the days between', () => {
    const { container } = renderCalendar({ rangeStart: '2026-12-03', rangeEnd: '2026-12-06' });

    const selected = [...container.querySelectorAll('[role="gridcell"][aria-selected="true"]')];
    expect(selected.map((cell) => cell.textContent?.trim())).toEqual(['3', '6']);
    expect(container.querySelectorAll('.fw-calendar__cell--in-range')).toHaveLength(2);
  });

  it('moves the roving tab stop with the arrow keys', async () => {
    const { container } = renderCalendar();
    const grid = screen.getByRole('grid', { name: 'Delivery date' });

    await fireEvent.keyDown(grid, { key: 'ArrowRight' });
    await tick();

    expect(tabStop(container)?.getAttribute('data-iso')).toBe('2026-12-04');
  });

  it('crosses a month boundary and updates the heading', async () => {
    const { container } = renderCalendar({ value: '2026-12-31' });
    const grid = screen.getByRole('grid', { name: 'Delivery date' });

    await fireEvent.keyDown(grid, { key: 'ArrowRight' });
    await tick();

    expect(screen.getByText('January 2027')).toBeTruthy();
    expect(tabStop(container)?.getAttribute('data-iso')).toBe('2027-01-01');
  });

  it('pages by month and keeps the day where the month allows', async () => {
    const { container } = renderCalendar({ value: '2026-12-15' });
    const grid = screen.getByRole('grid', { name: 'Delivery date' });

    await fireEvent.keyDown(grid, { key: 'PageDown' });
    await tick();

    expect(screen.getByText('January 2027')).toBeTruthy();
    expect(tabStop(container)?.getAttribute('data-iso')).toBe('2027-01-15');
  });

  it('jumps to the start and end of the week with Home and End', async () => {
    const { container } = renderCalendar();
    const grid = screen.getByRole('grid', { name: 'Delivery date' });

    await fireEvent.keyDown(grid, { key: 'End' });
    await tick();
    expect(tabStop(container)?.getAttribute('data-iso')).toBe('2026-12-06');

    await fireEvent.keyDown(grid, { key: 'Home' });
    await tick();
    expect(screen.getByText('November 2026')).toBeTruthy();
    expect(tabStop(container)?.getAttribute('data-iso')).toBe('2026-11-30');
  });

  it('starts the week on Sunday when asked', () => {
    const { container } = renderCalendar({ weekStartsOn: 0 });

    const headers = container.querySelectorAll('th[scope="col"]');

    expect(headers[0].querySelector('abbr')?.getAttribute('title')).toBe('Sunday');
  });

  it('disables days outside the min and max bounds', () => {
    const { container } = renderCalendar({ min: '2026-12-10', max: '2026-12-20' });

    const day = (iso: string) =>
      container.querySelector<HTMLButtonElement>(`.fw-calendar__day[data-iso="${iso}"]`);

    expect(day('2026-12-09')?.disabled).toBe(true);
    expect(day('2026-12-10')?.disabled).toBe(false);
    expect(day('2026-12-20')?.disabled).toBe(false);
    expect(day('2026-12-21')?.disabled).toBe(true);
  });

  it('clamps keyboard movement to the bounds', async () => {
    const { container } = renderCalendar({ value: '2026-12-10', min: '2026-12-10' });
    const grid = screen.getByRole('grid', { name: 'Delivery date' });

    await fireEvent.keyDown(grid, { key: 'ArrowLeft' });
    await tick();

    expect(tabStop(container)?.getAttribute('data-iso')).toBe('2026-12-10');
    expect(screen.getByText('December 2026')).toBeTruthy();
  });

  it('disables the month buttons at the bounds', () => {
    renderCalendar({ value: '2026-12-15', min: '2026-12-01', max: '2026-12-31' });

    const previous = screen.getByRole('button', { name: 'Previous month' }) as HTMLButtonElement;
    const next = screen.getByRole('button', { name: 'Next month' }) as HTMLButtonElement;

    expect(previous.disabled).toBe(true);
    expect(next.disabled).toBe(true);
  });
});

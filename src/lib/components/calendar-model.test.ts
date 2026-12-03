import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonthsClamped,
  buildMonthGrid,
  clampIsoDate,
  compareIsoDates,
  dayLabel,
  daysInMonth,
  isLeapYear,
  monthLabel,
  parseIsoDate,
  toIsoDate,
  weekdayHeaders,
  weekdayOf
} from './calendar-model';

describe('calendar-model', () => {
  it('knows leap years and month lengths', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);

    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2026, 4)).toBe(30);
    expect(daysInMonth(2026, 12)).toBe(31);
  });

  it('parses only valid ISO dates', () => {
    expect(parseIsoDate('2026-12-03')).toEqual({ year: 2026, month: 12, day: 3 });
    expect(parseIsoDate('2024-02-29')).toEqual({ year: 2024, month: 2, day: 29 });

    expect(parseIsoDate('2026-02-29')).toBeNull();
    expect(parseIsoDate('2026-13-01')).toBeNull();
    expect(parseIsoDate('2026-12-32')).toBeNull();
    expect(parseIsoDate('3 December 2026')).toBeNull();
    expect(parseIsoDate('2026-12')).toBeNull();
  });

  it('formats zero-padded ISO dates', () => {
    expect(toIsoDate(2026, 1, 5)).toBe('2026-01-05');
    expect(toIsoDate(999, 12, 31)).toBe('0999-12-31');
  });

  it('compares and clamps ISO dates', () => {
    expect(compareIsoDates('2026-12-03', '2026-12-03')).toBe(0);
    expect(compareIsoDates('2026-12-02', '2026-12-03')).toBe(-1);
    expect(compareIsoDates('2027-01-01', '2026-12-31')).toBe(1);

    expect(clampIsoDate('2026-12-15', '2026-12-10', '2026-12-20')).toBe('2026-12-15');
    expect(clampIsoDate('2026-12-05', '2026-12-10', '2026-12-20')).toBe('2026-12-10');
    expect(clampIsoDate('2026-12-25', '2026-12-10', '2026-12-20')).toBe('2026-12-20');
    expect(clampIsoDate('2026-12-15')).toBe('2026-12-15');
  });

  it('resolves weekdays with Sunday as zero', () => {
    expect(weekdayOf(2026, 12, 3)).toBe(4);
    expect(weekdayOf(2026, 12, 6)).toBe(0);
    expect(weekdayOf(2026, 12, 7)).toBe(1);
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays(2026, 12, 31, 1)).toEqual({ year: 2027, month: 1, day: 1 });
    expect(addDays(2026, 1, 1, -1)).toEqual({ year: 2025, month: 12, day: 31 });
    expect(addDays(2024, 2, 28, 1)).toEqual({ year: 2024, month: 2, day: 29 });
  });

  it('adds months and clamps the day to the target length', () => {
    expect(addMonthsClamped(2026, 1, 31, 1)).toEqual({ year: 2026, month: 2, day: 28 });
    expect(addMonthsClamped(2024, 1, 31, 1)).toEqual({ year: 2024, month: 2, day: 29 });
    expect(addMonthsClamped(2026, 12, 15, 1)).toEqual({ year: 2027, month: 1, day: 15 });
    expect(addMonthsClamped(2026, 1, 15, -1)).toEqual({ year: 2025, month: 12, day: 15 });
  });

  it('builds a six-week grid that starts on the requested weekday', () => {
    const mondayGrid = buildMonthGrid(2026, 12, 1);

    expect(mondayGrid).toHaveLength(42);
    expect(mondayGrid[0]).toMatchObject({ iso: '2026-11-30', inMonth: false });
    expect(mondayGrid[1]).toMatchObject({ iso: '2026-12-01', inMonth: true });
    expect(mondayGrid[41]).toMatchObject({ iso: '2027-01-10', inMonth: false });
    expect(mondayGrid.filter((day) => day.inMonth)).toHaveLength(31);

    const sundayGrid = buildMonthGrid(2026, 12, 0);
    expect(sundayGrid[0]).toMatchObject({ iso: '2026-11-29', inMonth: false });
  });

  it('labels months, days and weekday headers', () => {
    expect(monthLabel(2026, 12)).toBe('December 2026');
    expect(dayLabel({ year: 2026, month: 12, day: 3 })).toBe('Thursday 3 December 2026');

    expect(weekdayHeaders(1)[0].full).toBe('Monday');
    expect(weekdayHeaders(1)[6].full).toBe('Sunday');
    expect(weekdayHeaders(0)[0].full).toBe('Sunday');
  });
});

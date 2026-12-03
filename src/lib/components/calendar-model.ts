export interface CivilDate {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
}

export interface CalendarDay extends CivilDate {
  iso: string;
  inMonth: boolean;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

const WEEKDAYS = [
  { full: 'Sunday', narrow: 'Su' },
  { full: 'Monday', narrow: 'Mo' },
  { full: 'Tuesday', narrow: 'Tu' },
  { full: 'Wednesday', narrow: 'We' },
  { full: 'Thursday', narrow: 'Th' },
  { full: 'Friday', narrow: 'Fr' },
  { full: 'Saturday', narrow: 'Sa' }
];

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function toIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)}`;
}

// ISO dates sort lexicographically once years are four digits, so a plain
// string comparison is the date comparison.
export function compareIsoDates(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function clampIsoDate(iso: string, min?: string, max?: string): string {
  if (min && compareIsoDates(iso, min) < 0) return min;
  if (max && compareIsoDates(iso, max) > 0) return max;
  return iso;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  const long = [1, 3, 5, 7, 8, 10, 12];
  return long.includes(month) ? 31 : 30;
}

export function parseIsoDate(value: string): CivilDate | null {
  const match = ISO_DATE.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;

  return { year, month, day };
}

// Sakamoto's algorithm returns 0 for Sunday. It avoids the Date year quirk and
// stays deterministic for any Gregorian year.
export function weekdayOf(year: number, month: number, day: number): number {
  const offsets = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  const y = month < 3 ? year - 1 : year;
  const raw =
    y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + offsets[month - 1] + day;
  return ((raw % 7) + 7) % 7;
}

export function addDays(year: number, month: number, day: number, delta: number): CivilDate {
  const next = new Date(year, month - 1, day + delta, 12);
  return { year: next.getFullYear(), month: next.getMonth() + 1, day: next.getDate() };
}

export function addMonthsClamped(
  year: number,
  month: number,
  day: number,
  delta: number
): CivilDate {
  const total = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth, day: Math.min(day, daysInMonth(nextYear, nextMonth)) };
}

export function buildMonthGrid(
  year: number,
  month: number,
  weekStartsOn: number
): CalendarDay[] {
  const offset = (weekdayOf(year, month, 1) - weekStartsOn + 7) % 7;
  // Six weeks keep the grid height stable when the month changes.
  const cells: CalendarDay[] = [];
  let cursor = addDays(year, month, 1, -offset);

  for (let i = 0; i < 42; i += 1) {
    cells.push({
      ...cursor,
      iso: toIsoDate(cursor.year, cursor.month, cursor.day),
      inMonth: cursor.year === year && cursor.month === month
    });
    cursor = addDays(cursor.year, cursor.month, cursor.day, 1);
  }

  return cells;
}

export function monthLabel(year: number, month: number): string {
  return `${MONTHS[month - 1]} ${year}`;
}

export function dayLabel(date: CivilDate): string {
  return `${WEEKDAYS[weekdayOf(date.year, date.month, date.day)].full} ${date.day} ${
    MONTHS[date.month - 1]
  } ${date.year}`;
}

export function weekdayHeaders(weekStartsOn: number): { full: string; narrow: string }[] {
  return Array.from({ length: 7 }, (_, index) => WEEKDAYS[(weekStartsOn + index) % 7]);
}

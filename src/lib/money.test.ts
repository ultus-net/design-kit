import { describe, expect, it } from 'vitest';
import { MoneyError, formatMoney, parseMoney } from './money';

interface Fixture {
  amountMinor: number;
  currency: string;
  locale: string;
  formatted: string;
}

const FIXTURES: Fixture[] = [
  { amountMinor: 123456, currency: 'USD', locale: 'en-US', formatted: '$1,234.56' },
  { amountMinor: 0, currency: 'USD', locale: 'en-US', formatted: '$0.00' },
  { amountMinor: 123456, currency: 'JPY', locale: 'en-US', formatted: '¥123,456' },
  { amountMinor: 123456, currency: 'EUR', locale: 'de-DE', formatted: '1.234,56\u00a0€' },
  { amountMinor: 99, currency: 'GBP', locale: 'en-GB', formatted: '£0.99' },
  { amountMinor: 250000, currency: 'EUR', locale: 'en-US', formatted: '€2,500.00' }
];

function errorCode(run: () => unknown): string | undefined {
  try {
    run();
    return undefined;
  } catch (error) {
    return error instanceof MoneyError ? error.code : (error as Error).name;
  }
}

describe('money', () => {
  it('formats minor units to a locale currency string', () => {
    for (const fixture of FIXTURES) {
      expect(formatMoney(fixture.amountMinor, fixture.currency, fixture.locale)).toBe(
        fixture.formatted
      );
    }
  });

  it('renders a zero-decimal currency without decimals', () => {
    const formatted = formatMoney(123456, 'JPY', 'en-US');

    // The same minor units gain cents in USD and have none in JPY.
    expect(formatted).toBe('¥123,456');
    expect(formatted).not.toContain('.');
    expect(formatMoney(123456, 'USD', 'en-US')).toBe('$1,234.56');
  });

  it('rejects over-precision and non-numeric input as invalid', () => {
    expect(errorCode(() => parseMoney('1.234', 'USD', 'en-US'))).toBe('invalid');
    expect(errorCode(() => parseMoney('12.5', 'JPY', 'en-US'))).toBe('invalid');
    expect(errorCode(() => parseMoney('abc', 'USD', 'en-US'))).toBe('invalid');
    expect(errorCode(() => parseMoney('', 'USD', 'en-US'))).toBe('invalid');

    expect(() => parseMoney('abc', 'USD', 'en-US')).toThrow(MoneyError);
  });

  it('rejects a negative value as negative', () => {
    expect(errorCode(() => parseMoney('-5.00', 'USD', 'en-US'))).toBe('negative');
    expect(errorCode(() => parseMoney('-$5.00', 'USD', 'en-US'))).toBe('negative');
    expect(errorCode(() => parseMoney('$-5.00', 'USD', 'en-US'))).toBe('negative');
  });

  it('rejects a repeated or misplaced currency symbol as invalid', () => {
    expect(errorCode(() => parseMoney('$$1,234.56', 'USD', 'en-US'))).toBe('invalid');
    expect(errorCode(() => parseMoney('1,234.56$5', 'USD', 'en-US'))).toBe('invalid');
  });

  it('parses the locale symbol, grouping and decimal separator', () => {
    expect(parseMoney('$1,234.56', 'USD', 'en-US')).toBe(123456);
    expect(parseMoney('1.234,56\u00a0€', 'EUR', 'de-DE')).toBe(123456);
    expect(parseMoney('¥123,456', 'JPY', 'en-US')).toBe(123456);
  });

  it('round-trips format then parse to the same minor units', () => {
    for (const fixture of FIXTURES) {
      const text = formatMoney(fixture.amountMinor, fixture.currency, fixture.locale);

      expect(parseMoney(text, fixture.currency, fixture.locale)).toBe(fixture.amountMinor);
    }
  });

  it('carries the code and name on the typed error', () => {
    const error = new MoneyError('negative');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('MoneyError');
    expect(error.code).toBe('negative');
  });
});

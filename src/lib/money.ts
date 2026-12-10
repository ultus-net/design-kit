const DEFAULT_LOCALE = 'en-US';

export type MoneyErrorCode = 'invalid' | 'negative';

export class MoneyError extends Error {
  readonly code: MoneyErrorCode;

  constructor(code: MoneyErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'MoneyError';
    this.code = code;
  }
}

function currencyFormatter(currency: string, locale: string): Intl.NumberFormat {
  return new Intl.NumberFormat(locale, { style: 'currency', currency });
}

// Fraction digits come from Intl, so USD resolves to 2 and JPY to 0. A hardcoded
// currency table would drift from the runtime's copy of the ISO data.
function fractionDigits(currency: string, locale: string): number {
  // A currency style always resolves this; the type is optional only because it
  // shares the shape of the unconstrained options object.
  return currencyFormatter(currency, locale).resolvedOptions().maximumFractionDigits ?? 2;
}

export function formatMoney(amountMinor: number, currency: string, locale = DEFAULT_LOCALE): string {
  const digits = fractionDigits(currency, locale);
  return currencyFormatter(currency, locale).format(amountMinor / 10 ** digits);
}

interface CurrencyParts {
  symbol: string;
  group: string;
  decimal: string;
  minus: string;
}

function currencyParts(currency: string, locale: string): CurrencyParts {
  const formatter = currencyFormatter(currency, locale);
  // A grouped sample makes the runtime emit its own separators and symbol.
  const sample = formatter.formatToParts(1234567.89);
  const part = (type: string) => sample.find((item) => item.type === type)?.value ?? '';
  const minus = formatter.formatToParts(-1).find((item) => item.type === 'minusSign')?.value ?? '-';

  return {
    symbol: part('currency'),
    group: part('group'),
    decimal: part('decimal') || '.',
    minus
  };
}

export function parseMoney(text: string, currency: string, locale = DEFAULT_LOCALE): number {
  const digits = fractionDigits(currency, locale);
  const { symbol, group, decimal, minus } = currencyParts(currency, locale);

  let cleaned = text.trim();
  if (cleaned === '') throw new MoneyError('invalid', 'Enter an amount.');

  if (symbol) cleaned = cleaned.split(symbol).join('');
  cleaned = cleaned.replace(/\s/g, '');

  if (cleaned.startsWith(minus) || cleaned.startsWith('-') || cleaned.startsWith('\u2212')) {
    throw new MoneyError('negative', 'Amount cannot be negative.');
  }

  if (group) cleaned = cleaned.split(group).join('');
  if (decimal !== '.') cleaned = cleaned.split(decimal).join('.');

  const match = /^(\d+)(?:\.(\d+))?$/.exec(cleaned);
  if (!match) throw new MoneyError('invalid', 'Enter a valid amount.');

  const fractionPart = match[2] ?? '';
  if (fractionPart.length > digits) {
    throw new MoneyError('invalid', `Use at most ${digits} decimal places.`);
  }

  const padded = fractionPart.padEnd(digits, '0');
  const amount = Number(match[1]) * 10 ** digits + (digits > 0 ? Number(padded) : 0);

  if (!Number.isSafeInteger(amount)) throw new MoneyError('invalid', 'Amount is too large.');

  return amount;
}

<script lang="ts">
  import Input from './Input.svelte';
  import Select from './Select.svelte';
  import { MoneyError, formatMoney, parseMoney } from '../money';

  interface CurrencyOption {
    value: string;
    label: string;
  }

  interface Props {
    id?: string;
    label: string;
    value?: number;
    currency?: string;
    locale?: string;
    currencies?: CurrencyOption[];
    hint?: string;
    disabled?: boolean;
    name?: string;
    oninput?: (amountMinor: number) => void;
    onchange?: (amountMinor: number) => void;
    [key: string]: unknown;
  }

  const DEFAULT_CURRENCIES: CurrencyOption[] = [
    { value: 'USD', label: 'US dollar' },
    { value: 'EUR', label: 'Euro' },
    { value: 'GBP', label: 'Pound sterling' },
    { value: 'JPY', label: 'Japanese yen' }
  ];

  let {
    id,
    label,
    value = $bindable(0),
    currency = $bindable('USD'),
    locale = 'en-US',
    currencies = DEFAULT_CURRENCIES,
    hint,
    disabled = false,
    name,
    oninput,
    onchange,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const inputId = $derived(id ?? `${uid}-money`);

  let draft = $state<string | null>(null);
  let error = $state<string | undefined>(undefined);

  const formatted = $derived(formatMoney(value, currency, locale));
  // Show the user's keystrokes while they edit, and the canonical format
  // whenever the draft is cleared.
  const text = $derived(draft ?? formatted);

  function messageFor(cause: unknown): string {
    return cause instanceof MoneyError ? cause.message : 'Enter a valid amount.';
  }

  function handleInput(event: Event) {
    const control = event.currentTarget as HTMLInputElement;
    draft = control.value;

    try {
      const next = parseMoney(draft, currency, locale);
      error = undefined;
      value = next;
      oninput?.(next);
    } catch (cause) {
      error = messageFor(cause);
    }
  }

  function handleChange() {
    // An invalid edit never moved the value, so the field reverts to it.
    draft = null;
    if (!error) onchange?.(value);
  }

  function handleCurrency(event: Event) {
    const control = event.currentTarget as HTMLSelectElement;
    currency = control.value;
    draft = null;
    error = undefined;
    onchange?.(value);
  }
</script>

<div class="fw-money">
  <div class="fw-money__amount">
    <Input
      id={inputId}
      {label}
      value={text}
      {name}
      {hint}
      error={error}
      {disabled}
      oninput={handleInput}
      onchange={handleChange}
      {...rest}
    />
  </div>
  <div class="fw-money__currency">
    <Select
      label="Currency"
      bind:value={currency}
      options={currencies}
      {disabled}
      onchange={handleCurrency}
    />
  </div>
</div>

<style>
  .fw-money {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 10rem;
    align-items: start;
    gap: var(--fw-space-3);
    font-family: var(--fw-font-body);
  }

  .fw-money__amount,
  .fw-money__currency {
    min-width: 0;
  }

  @media (max-width: 420px) {
    .fw-money {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>

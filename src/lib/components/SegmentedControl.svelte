<script lang="ts">
  import { tick } from 'svelte';

  interface SegmentOption {
    value: string;
    label: string;
    disabled?: boolean;
  }

  interface Props {
    label: string;
    options: SegmentOption[];
    value?: string;
    name?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    onchange?: (event: Event) => void;
    [key: string]: unknown;
  }

  let {
    label,
    options,
    value = $bindable(''),
    name,
    hint,
    error,
    disabled = false,
    onchange,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const labelId = `${uid}-label`;
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;
  const describedBy = $derived(
    [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined
  );

  let group = $state<HTMLDivElement>();

  const enabled = $derived(options.filter((option) => !option.disabled));
  // A value that matches no enabled option must not leave the group with no
  // tab stop, and a disabled option must never take the roving tab stop.
  const tabbable = $derived(
    enabled.some((option) => option.value === value) ? value : (enabled[0]?.value ?? '')
  );

  function select(next: string, event?: Event) {
    if (disabled) return;
    value = next;
    if (event) onchange?.(event);
  }

  async function move(step: 1 | -1) {
    const count = enabled.length;
    if (count === 0 || disabled) return;

    const current = enabled.findIndex((option) => option.value === value);
    const start = current === -1 ? (step === 1 ? -1 : 0) : current;
    const next = enabled[(start + step + count) % count];

    select(next.value);
    await tick();
    focusOption(next.value);
  }

  async function jump(index: 1 | -1) {
    if (enabled.length === 0 || disabled) return;
    const next = index === 1 ? enabled[0] : enabled[enabled.length - 1];
    select(next.value);
    await tick();
    focusOption(next.value);
  }

  function focusOption(optionValue: string) {
    const buttons = group?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? [];
    Array.from(buttons)
      .find((button) => button.dataset.value === optionValue)
      ?.focus();
  }

  function handleKeydown(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        move(1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        move(-1);
        break;
      case 'Home':
        event.preventDefault();
        jump(1);
        break;
      case 'End':
        event.preventDefault();
        jump(-1);
        break;
      default:
        break;
    }
  }
</script>

<div class="fw-segment" class:fw-segment--error={Boolean(error)}>
  <span class="fw-segment__label" id={labelId}>{label}</span>
  <!-- svelte-ignore a11y_role_supports_aria_props_implicit -->
  <div
    class="fw-segment__group"
    role="radiogroup"
    aria-labelledby={labelId}
    aria-invalid={error ? true : undefined}
    aria-describedby={describedBy}
    bind:this={group}
    onkeydown={handleKeydown}
    {...rest}
  >
    {#each options as option (option.value)}
      <button
        type="button"
        class="fw-segment__option"
        role="radio"
        aria-checked={option.value === value}
        tabindex={option.value === tabbable ? 0 : -1}
        data-value={option.value}
        disabled={disabled || option.disabled}
        onclick={(event) => select(option.value, event)}
      >
        {option.label}
      </button>
    {/each}
  </div>
  {#if name}<input type="hidden" {name} {value} />{/if}
  {#if hint}<p class="fw-segment__hint" id={hintId}>{hint}</p>{/if}
  {#if error}<p class="fw-segment__error" id={errorId}>{error}</p>{/if}
</div>

<style>
  .fw-segment {
    display: grid;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
  }

  .fw-segment__label {
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-segment__group {
    display: inline-flex;
    justify-self: start;
    padding: 2px;
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-sunken);
  }

  .fw-segment__option {
    padding: var(--fw-space-2) var(--fw-space-4);
    border: 1px solid transparent;
    border-radius: var(--fw-radius-sm);
    background: transparent;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-medium);
    line-height: var(--fw-line-height-body-xs);
    cursor: pointer;
    transition:
      background var(--fw-motion-fast) var(--fw-motion-ease),
      color var(--fw-motion-fast) var(--fw-motion-ease);
  }

  .fw-segment__option:hover:not(:disabled) {
    color: var(--fw-text);
  }

  .fw-segment__option[aria-checked='true'] {
    border-color: var(--fw-border);
    background: var(--fw-raised);
    color: var(--fw-text);
    box-shadow: 0 1px 0 var(--fw-border);
  }

  .fw-segment__option:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-segment__option:disabled {
    color: var(--fw-text-muted);
    cursor: default;
    opacity: 0.6;
  }

  .fw-segment--error .fw-segment__label,
  .fw-segment__error {
    color: var(--fw-danger);
  }

  .fw-segment--error .fw-segment__group {
    border-color: var(--fw-danger);
  }

  .fw-segment__hint,
  .fw-segment__error {
    margin: 0;
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .fw-segment__hint {
    color: var(--fw-text-muted);
  }
</style>

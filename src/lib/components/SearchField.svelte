<script lang="ts">
  interface Props {
    id?: string;
    label: string;
    value?: string;
    name?: string;
    placeholder?: string;
    hint?: string;
    disabled?: boolean;
    onclear?: () => void;
    onsearch?: (value: string) => void;
    [key: string]: unknown;
  }

  let {
    id,
    label,
    value = $bindable(''),
    name,
    placeholder,
    hint,
    disabled = false,
    onclear,
    onsearch,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const inputId = $derived(id ?? `${uid}-search`);
  const hintId = `${uid}-hint`;
  const describedBy = $derived(hint ? hintId : undefined);

  function clear() {
    value = '';
    onclear?.();
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') onsearch?.(value);
  }
</script>

<div class="fw-search">
  <label class="fw-search__label" for={inputId}>{label}</label>
  <div class="fw-search__row">
    <input
      id={inputId}
      class="fw-search__control"
      type="search"
      bind:value
      {name}
      {placeholder}
      {disabled}
      aria-describedby={describedBy}
      onkeydown={onKeydown}
      {...rest}
    />
    {#if value !== ''}
      <button type="button" class="fw-search__clear" aria-label="Clear search" onclick={clear}>
        <span aria-hidden="true">×</span>
      </button>
    {/if}
  </div>
  {#if hint}<p class="fw-search__hint" id={hintId}>{hint}</p>{/if}
</div>

<style>
  .fw-search {
    display: grid;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
  }

  .fw-search__label {
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-search__row {
    position: relative;
  }

  .fw-search__control {
    width: 100%;
    padding: var(--fw-space-3);
    padding-inline-end: var(--fw-space-9);
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-input);
    line-height: var(--fw-line-height-input);
    transition: border-color var(--fw-motion-fast) var(--fw-motion-ease);
  }

  .fw-search__control::placeholder {
    color: var(--fw-text-muted);
  }

  .fw-search__control:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
    border-color: var(--fw-accent);
  }

  .fw-search__control:disabled {
    background: var(--fw-sunken);
    color: var(--fw-text-muted);
    cursor: default;
  }

  .fw-search__clear {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-end: var(--fw-space-2);
    width: var(--fw-space-6);
    height: var(--fw-space-6);
    padding: 0;
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text-muted);
    transform: translateY(-50%);
    cursor: pointer;
  }

  .fw-search__clear:hover {
    background: var(--fw-sunken);
    color: var(--fw-text);
  }

  .fw-search__clear:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-search__hint {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

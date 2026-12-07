<script lang="ts">
  import Tag from './Tag.svelte';

  interface Props {
    id?: string;
    label: string;
    values?: string[];
    placeholder?: string;
    hint?: string;
    disabled?: boolean;
    onchange?: (values: string[]) => void;
    [key: string]: unknown;
  }

  let {
    id,
    label,
    values = $bindable([]),
    placeholder,
    hint,
    disabled = false,
    onchange,
    ...rest
  }: Props = $props();

  let draft = $state('');
  const uid = $props.id();
  const inputId = $derived(id ?? `${uid}-tag-input`);
  const hintId = `${uid}-hint`;
  const describedBy = $derived(hint ? hintId : undefined);

  function commit(next: string[]) {
    values = next;
    onchange?.(values);
  }

  function add(raw: string) {
    const next = raw.trim();
    if (next === '' || values.includes(next)) return;
    commit([...values, next]);
    draft = '';
  }

  function remove(item: string) {
    commit(values.filter((value) => value !== item));
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      add(draft);
    } else if (event.key === 'Backspace' && draft === '' && values.length > 0) {
      event.preventDefault();
      remove(values[values.length - 1]);
    }
  }
</script>

<div class="fw-tag-input">
  <label class="fw-tag-input__label" for={inputId}>{label}</label>
  <div class="fw-tag-input__box">
    {#each values as item (item)}
      <Tag label={item} dismissible onDismiss={() => remove(item)} />
    {/each}
    <input
      id={inputId}
      class="fw-tag-input__control"
      type="text"
      bind:value={draft}
      {placeholder}
      {disabled}
      aria-describedby={describedBy}
      onkeydown={onKeydown}
      {...rest}
    />
  </div>
  {#if hint}<p class="fw-tag-input__hint" id={hintId}>{hint}</p>{/if}
</div>

<style>
  .fw-tag-input {
    display: grid;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
  }

  .fw-tag-input__label {
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-tag-input__box {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--fw-space-2);
    padding: var(--fw-space-2) var(--fw-space-3);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
  }

  .fw-tag-input__box:focus-within {
    outline: 2px solid var(--fw-focus);
    outline-offset: 1px;
  }

  .fw-tag-input__control {
    flex: 1 1 8rem;
    min-width: 0;
    border: 0;
    background: transparent;
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .fw-tag-input__control:focus-visible {
    outline: none;
  }

  .fw-tag-input__control::placeholder {
    color: var(--fw-text-muted);
  }

  .fw-tag-input__control:disabled {
    background: var(--fw-sunken);
    cursor: default;
  }

  .fw-tag-input__hint {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

<script lang="ts">
  interface Props {
    id?: string;
    label: string;
    hint?: string;
    error?: string;
    multiple?: boolean;
    accept?: string;
    disabled?: boolean;
    name?: string;
    buttonLabel?: string;
    onchange?: (event: Event) => void;
    [key: string]: unknown;
  }

  let {
    id,
    label,
    hint,
    error,
    multiple = false,
    accept,
    disabled = false,
    name,
    buttonLabel = 'Choose file',
    onchange,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const inputId = $derived(id ?? `${uid}-file`);
  const labelId = `${uid}-label`;
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;
  const describedBy = $derived(
    [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined
  );

  let input: HTMLInputElement | undefined;
  let files = $state<File[]>([]);

  const summary = $derived(
    files.length === 0
      ? 'No file chosen'
      : files.length === 1
        ? '1 file chosen'
        : `${files.length} files chosen`
  );

  function handleChange(event: Event) {
    const target = event.currentTarget as HTMLInputElement;
    files = Array.from(target.files ?? []);
    onchange?.(event);
  }

  function clear() {
    if (!input) return;
    input.value = '';
    files = [];
  }

  function choose() {
    if (!disabled) input?.click();
  }
</script>

<div class="fw-file" class:fw-file--error={Boolean(error)}>
  <span class="fw-file__label" id={labelId}>{label}</span>
  <div class="fw-file__row">
    <button
      type="button"
      class="fw-file__button"
      aria-label={`${buttonLabel} for ${label}`}
      aria-describedby={describedBy}
      disabled={disabled}
      onclick={choose}
    >
      {buttonLabel}
    </button>
    <span class="fw-file__summary">{summary}</span>
    {#if files.length > 0 && !disabled}
      <button
        type="button"
        class="fw-file__clear"
        aria-label={`Clear ${label}`}
        onclick={clear}
      >
        Clear
      </button>
    {/if}
    <input
      bind:this={input}
      id={inputId}
      class="fw-file__control"
      type="file"
      {name}
      {multiple}
      {accept}
      {disabled}
      aria-labelledby={labelId}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy}
      onchange={handleChange}
      {...rest}
    />
  </div>
  {#if files.length > 0}
    <ul class="fw-file__list" aria-live="polite">
      {#each files as file (file.name + file.size)}
        <li class="fw-file__item">{file.name}</li>
      {/each}
    </ul>
  {/if}
  {#if hint}<p class="fw-file__hint" id={hintId}>{hint}</p>{/if}
  {#if error}<p class="fw-file__error" id={errorId}>{error}</p>{/if}
</div>

<style>
  .fw-file {
    display: grid;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
  }

  .fw-file__label {
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-file__row {
    display: flex;
    align-items: center;
    gap: var(--fw-space-3);
    min-width: 0;
  }

  .fw-file__button {
    flex: none;
    padding: var(--fw-space-2) var(--fw-space-3);
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-medium);
    cursor: pointer;
  }

  .fw-file__button:hover:not(:disabled) {
    background: var(--fw-sunken);
  }

  .fw-file__button:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-file__button:disabled {
    background: var(--fw-sunken);
    color: var(--fw-text-muted);
    cursor: default;
  }

  .fw-file__summary {
    min-width: 0;
    overflow: hidden;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .fw-file__clear {
    flex: none;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--fw-accent-strong);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    text-decoration: underline;
    cursor: pointer;
  }

  .fw-file__clear:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-file__control {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    border: 0;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  .fw-file__list {
    display: grid;
    gap: var(--fw-space-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .fw-file__item {
    overflow: hidden;
    color: var(--fw-text);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .fw-file--error .fw-file__label,
  .fw-file__error {
    color: var(--fw-danger);
  }

  .fw-file--error .fw-file__button {
    border-color: var(--fw-danger);
  }

  .fw-file__hint,
  .fw-file__error {
    margin: 0;
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .fw-file__hint {
    color: var(--fw-text-muted);
  }
</style>

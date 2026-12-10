<script lang="ts">
  import { tick } from 'svelte';
  import Toolbar from './Toolbar.svelte';
  import { renderMarkdown } from '../markdown';

  interface Props {
    id?: string;
    label: string;
    value?: string;
    maxLength?: number;
    placeholder?: string;
    disabled?: boolean;
    rows?: number;
    name?: string;
    oninput?: (event: Event) => void;
    [key: string]: unknown;
  }

  let {
    id,
    label,
    value = $bindable(''),
    maxLength,
    placeholder,
    disabled = false,
    rows = 6,
    name,
    oninput,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const textareaId = $derived(id ?? `${uid}-rich-text`);
  const countId = `${uid}-count`;
  const describedBy = $derived(maxLength !== undefined ? countId : undefined);

  let textarea = $state<HTMLTextAreaElement | null>(null);
  let preview = $state(false);

  const length = $derived(value.length);
  const atLimit = $derived(maxLength !== undefined && length >= maxLength);
  const previewHtml = $derived(preview ? renderMarkdown(value) : '');

  function clamp(text: string): string {
    return maxLength !== undefined ? text.slice(0, maxLength) : text;
  }

  async function restoreSelection(start: number, end: number) {
    await tick();
    if (!textarea) return;
    textarea.focus();
    textarea.setSelectionRange(start, end);
  }

  function handleInput(event: Event) {
    const element = event.currentTarget as HTMLTextAreaElement;
    if (maxLength !== undefined && element.value.length > maxLength) {
      const next = element.value.slice(0, maxLength);
      element.value = next;
      value = next;
    } else {
      value = element.value;
    }
    oninput?.(event);
  }

  async function insertText(text: string) {
    if (!textarea || disabled) return;
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? start;
    const next = clamp(textarea.value.slice(0, start) + text + textarea.value.slice(end));
    value = next;
    const caret = Math.min(start + text.length, next.length);
    await restoreSelection(caret, caret);
  }

  function handlePaste(event: ClipboardEvent) {
    if (disabled) return;
    event.preventDefault();
    const text = event.clipboardData?.getData('text/plain') ?? '';
    if (text !== '') void insertText(text);
  }

  async function wrapInline(marker: string) {
    if (!textarea || disabled) return;
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? start;
    const selected = value.slice(start, end);
    const before = value.slice(Math.max(0, start - marker.length), start);
    const after = value.slice(end, end + marker.length);

    if (before === marker && after === marker) {
      value = value.slice(0, start - marker.length) + selected + value.slice(end + marker.length);
      await restoreSelection(start - marker.length, end - marker.length);
      return;
    }

    value = value.slice(0, start) + marker + selected + marker + value.slice(end);
    await restoreSelection(start + marker.length, end + marker.length);
  }

  async function insertLink() {
    if (!textarea || disabled) return;
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? start;
    const selected = value.slice(start, end);
    const labelText = selected === '' ? 'text' : selected;
    const placeholderUrl = 'https://';
    const inserted = `[${labelText}](${placeholderUrl})`;

    value = value.slice(0, start) + inserted + value.slice(end);
    const urlStart = start + labelText.length + 3;
    await restoreSelection(urlStart, urlStart + placeholderUrl.length);
  }

  async function prefixLines(prefix: string) {
    if (!textarea || disabled) return;
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? start;
    const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const nextNewline = value.indexOf('\n', end);
    const lineEnd = nextNewline === -1 ? value.length : nextNewline;
    const block = value.slice(lineStart, lineEnd);
    const lines = block.split('\n');
    const alreadyPrefixed = lines.every((line) => line.startsWith(prefix));
    const nextBlock = lines
      .map((line) => (alreadyPrefixed ? line.slice(prefix.length) : prefix + line))
      .join('\n');

    const lineStarts: number[] = [];
    let offset = lineStart;
    for (const line of lines) {
      lineStarts.push(offset);
      offset += line.length + 1;
    }

    const mapPosition = (position: number) => {
      let shift = 0;
      for (const lineStartPosition of lineStarts) {
        if (alreadyPrefixed) {
          if (lineStartPosition + prefix.length <= position) shift -= prefix.length;
        } else if (lineStartPosition <= position) {
          shift += prefix.length;
        }
      }
      return Math.max(lineStart, Math.min(lineStart + nextBlock.length, position + shift));
    };

    const mappedStart = mapPosition(start);
    const mappedEnd = mapPosition(end);
    value = value.slice(0, lineStart) + nextBlock + value.slice(lineEnd);
    await restoreSelection(mappedStart, mappedEnd);
  }

  async function insertCode() {
    if (!textarea || disabled) return;
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? start;
    const selected = value.slice(start, end);

    if (!selected.includes('\n')) {
      await wrapInline('`');
      return;
    }

    const fence = `\`\`\`\n${selected}\n\`\`\``;
    value = value.slice(0, start) + fence + value.slice(end);
    await restoreSelection(start + 4, start + 4 + selected.length);
  }

  function handleKeydown(event: KeyboardEvent) {
    if (disabled || preview) return;
    if (!(event.metaKey || event.ctrlKey) || event.altKey) return;

    switch (event.key.toLowerCase()) {
      case 'b':
        event.preventDefault();
        void wrapInline('**');
        break;
      case 'i':
        event.preventDefault();
        void wrapInline('_');
        break;
      case 'k':
        event.preventDefault();
        void insertLink();
        break;
      default:
        break;
    }
  }

  async function togglePreview() {
    preview = !preview;
    if (!preview) {
      await tick();
      textarea?.focus();
    }
  }
</script>

<div class="fw-rich-text">
  <div class="fw-rich-text__header">
    <label class="fw-rich-text__label" for={textareaId}>{label}</label>
    <button
      type="button"
      class="fw-rich-text__preview-toggle"
      aria-pressed={preview}
      onclick={togglePreview}
    >
      Preview
    </button>
  </div>

  {#if !preview}
    <Toolbar label={`${label} formatting`}>
      <button
        type="button"
        class="fw-rich-text__command fw-rich-text__command--bold"
        aria-label="Bold"
        title="Bold (Ctrl+B)"
        {disabled}
        onclick={() => wrapInline('**')}
      >
        B
      </button>
      <button
        type="button"
        class="fw-rich-text__command fw-rich-text__command--italic"
        aria-label="Italic"
        title="Italic (Ctrl+I)"
        {disabled}
        onclick={() => wrapInline('_')}
      >
        I
      </button>
      <button
        type="button"
        class="fw-rich-text__command"
        aria-label="Link"
        title="Link (Ctrl+K)"
        {disabled}
        onclick={insertLink}
      >
        Link
      </button>
      <button
        type="button"
        class="fw-rich-text__command"
        aria-label="Bullet list"
        title="Bullet list"
        {disabled}
        onclick={() => prefixLines('- ')}
      >
        List
      </button>
      <button
        type="button"
        class="fw-rich-text__command"
        aria-label="Quote"
        title="Quote"
        {disabled}
        onclick={() => prefixLines('> ')}
      >
        Quote
      </button>
      <button
        type="button"
        class="fw-rich-text__command"
        aria-label="Code"
        title="Code"
        {disabled}
        onclick={insertCode}
      >
        Code
      </button>
    </Toolbar>
  {/if}

  <!-- The source stays mounted while previewing, so the native undo stack and
       the caret survive the toggle. An inline display beats the class rule. -->
  <div class="fw-rich-text__source" style:display={preview ? 'none' : null}>
    <textarea
      id={textareaId}
      class="fw-rich-text__control"
      {name}
      {placeholder}
      {rows}
      {disabled}
      bind:this={textarea}
      bind:value
      maxlength={maxLength}
      aria-describedby={describedBy}
      oninput={handleInput}
      onpaste={handlePaste}
      onkeydown={handleKeydown}
      {...rest}
    ></textarea>
    {#if maxLength !== undefined}
      <p class="fw-rich-text__count" id={countId}>{length}/{maxLength}</p>
    {/if}
  </div>

  {#if preview}
    <div class="fw-rich-text__preview-region" role="region" aria-label={`${label} preview`}>
      <div class="fw-rich-text__preview-body">{@html previewHtml}</div>
    </div>
  {/if}

  <span class="fw-rich-text__status" role="status" aria-live="polite">
    {atLimit ? 'Character limit reached' : ''}
  </span>
</div>

<style>
  .fw-rich-text {
    display: grid;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
  }

  .fw-rich-text__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--fw-space-2);
  }

  .fw-rich-text__label {
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-rich-text__preview-toggle {
    padding: var(--fw-space-1) var(--fw-space-2);
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
    cursor: pointer;
  }

  .fw-rich-text__preview-toggle[aria-pressed='true'] {
    background: var(--fw-accent-tint);
    border-color: var(--fw-accent);
  }

  .fw-rich-text__preview-toggle:focus-visible,
  .fw-rich-text__command:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .fw-rich-text__command {
    padding: var(--fw-space-1) var(--fw-space-2);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
    cursor: pointer;
  }

  .fw-rich-text__command--bold {
    font-weight: var(--fw-weight-semibold);
  }

  .fw-rich-text__command--italic {
    font-style: italic;
  }

  .fw-rich-text__command:hover:not(:disabled) {
    background: var(--fw-sunken);
  }

  .fw-rich-text__command:disabled {
    color: var(--fw-text-muted);
    cursor: default;
    opacity: 0.6;
  }

  .fw-rich-text__source {
    display: grid;
    gap: var(--fw-space-1);
  }

  .fw-rich-text__control {
    width: 100%;
    padding: var(--fw-space-3);
    border: 1px solid var(--fw-border-strong);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-input);
    line-height: var(--fw-line-height-input);
    border-radius: var(--fw-radius-sm);
    resize: vertical;
    transition: border-color var(--fw-motion-fast) var(--fw-motion-ease);
  }

  .fw-rich-text__control::placeholder {
    color: var(--fw-text-muted);
  }

  .fw-rich-text__control:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
    border-color: var(--fw-accent);
  }

  .fw-rich-text__control:disabled {
    background: var(--fw-sunken);
    color: var(--fw-text-muted);
    cursor: default;
  }

  .fw-rich-text__count {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
    text-align: end;
  }

  .fw-rich-text__preview-region {
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    padding: var(--fw-space-3);
  }

  .fw-rich-text__preview-body {
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .fw-rich-text__preview-body :global(p) {
    margin: 0 0 var(--fw-space-2);
  }

  .fw-rich-text__preview-body :global(p:last-child) {
    margin-block-end: 0;
  }

  .fw-rich-text__preview-body :global(ul),
  .fw-rich-text__preview-body :global(ol) {
    margin: 0 0 var(--fw-space-2);
    padding-inline-start: var(--fw-space-5);
  }

  .fw-rich-text__preview-body :global(blockquote) {
    margin: 0 0 var(--fw-space-2);
    padding-inline-start: var(--fw-space-3);
    border-inline-start: 2px solid var(--fw-border-strong);
    color: var(--fw-text-muted);
  }

  .fw-rich-text__preview-body :global(code) {
    padding: 0 var(--fw-space-1);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-sunken);
    font-family: var(--fw-font-mono);
    font-size: 0.875em;
  }

  .fw-rich-text__preview-body :global(pre) {
    margin: 0 0 var(--fw-space-2);
    padding: var(--fw-space-2) var(--fw-space-3);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-sunken);
    overflow-x: auto;
  }

  .fw-rich-text__preview-body :global(pre code) {
    padding: 0;
    background: transparent;
  }

  .fw-rich-text__preview-body :global(a) {
    color: var(--fw-accent);
  }

  .fw-rich-text__status {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>

import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import RichTextEditor from './RichTextEditor.svelte';

function setup(props: Record<string, unknown> = {}) {
  const result = render(RichTextEditor, { props: { label: 'Note', ...props } });
  const textarea = screen.getByLabelText('Note') as HTMLTextAreaElement;

  return { ...result, textarea };
}

function select(textarea: HTMLTextAreaElement, start: number, end: number) {
  textarea.focus();
  textarea.setSelectionRange(start, end);
}

describe('RichTextEditor', () => {
  it('labels the textarea and exposes the toolbar commands', () => {
    setup({ value: 'hello' });

    expect(screen.getByRole('textbox', { name: 'Note' })).toBeTruthy();
    for (const name of ['Bold', 'Italic', 'Link', 'Bullet list', 'Quote', 'Code']) {
      expect(screen.getByRole('button', { name })).toBeTruthy();
    }
  });

  it('wraps and unwraps a bold selection and keeps focus in the textarea', async () => {
    const { textarea } = setup({ value: 'hello', rows: 4 });
    select(textarea, 0, 5);

    await fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
    await tick();

    expect(textarea.value).toBe('**hello**');
    expect(textarea.selectionStart).toBe(2);
    expect(textarea.selectionEnd).toBe(7);
    expect(document.activeElement).toBe(textarea);

    await fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
    await tick();

    expect(textarea.value).toBe('hello');
    expect(textarea.selectionStart).toBe(0);
    expect(textarea.selectionEnd).toBe(5);
    expect(document.activeElement).toBe(textarea);
  });

  it('wraps an italic selection with underscores', async () => {
    const { textarea } = setup({ value: 'hello' });
    select(textarea, 0, 5);

    await fireEvent.click(screen.getByRole('button', { name: 'Italic' }));
    await tick();

    expect(textarea.value).toBe('_hello_');
    expect(textarea.selectionStart).toBe(1);
    expect(textarea.selectionEnd).toBe(6);
  });

  it('wraps a selection in a link and selects the placeholder url', async () => {
    const { textarea } = setup({ value: 'hello' });
    select(textarea, 0, 5);

    await fireEvent.click(screen.getByRole('button', { name: 'Link' }));
    await tick();

    expect(textarea.value).toBe('[hello](https://)');
    expect(textarea.selectionStart).toBe(8);
    expect(textarea.selectionEnd).toBe(16);
    expect(document.activeElement).toBe(textarea);
  });

  it('inserts link text and a placeholder url when the selection is empty', async () => {
    const { textarea } = setup({ value: '' });
    select(textarea, 0, 0);

    await fireEvent.click(screen.getByRole('button', { name: 'Link' }));
    await tick();

    expect(textarea.value).toBe('[text](https://)');
    expect(textarea.selectionStart).toBe(7);
    expect(textarea.selectionEnd).toBe(15);
  });

  it('prefixes selected lines as a bullet list and toggles it off', async () => {
    const { textarea } = setup({ value: 'one\ntwo' });
    select(textarea, 0, 7);

    await fireEvent.click(screen.getByRole('button', { name: 'Bullet list' }));
    await tick();

    expect(textarea.value).toBe('- one\n- two');
    expect(textarea.selectionStart).toBe(2);
    expect(textarea.selectionEnd).toBe(11);
    expect(document.activeElement).toBe(textarea);

    await fireEvent.click(screen.getByRole('button', { name: 'Bullet list' }));
    await tick();

    expect(textarea.value).toBe('one\ntwo');
    expect(textarea.selectionStart).toBe(0);
    expect(textarea.selectionEnd).toBe(7);
  });

  it('prefixes selected lines as a quote and toggles it off', async () => {
    const { textarea } = setup({ value: 'one\ntwo' });
    select(textarea, 0, 7);

    await fireEvent.click(screen.getByRole('button', { name: 'Quote' }));
    await tick();

    expect(textarea.value).toBe('> one\n> two');
    expect(document.activeElement).toBe(textarea);

    await fireEvent.click(screen.getByRole('button', { name: 'Quote' }));
    await tick();

    expect(textarea.value).toBe('one\ntwo');
  });

  it('wraps a single line in inline code and a multiline selection in a fence', async () => {
    const { textarea } = setup({ value: 'hello' });
    select(textarea, 0, 5);

    await fireEvent.click(screen.getByRole('button', { name: 'Code' }));
    await tick();

    expect(textarea.value).toBe('`hello`');
    expect(textarea.selectionStart).toBe(1);
    expect(textarea.selectionEnd).toBe(6);

    await fireEvent.input(textarea, { target: { value: 'one\ntwo' } });
    select(textarea, 0, 7);

    await fireEvent.click(screen.getByRole('button', { name: 'Code' }));
    await tick();

    expect(textarea.value).toBe('```\none\ntwo\n```');
    expect(textarea.selectionStart).toBe(4);
    expect(textarea.selectionEnd).toBe(11);
  });

  it('runs the bold and italic shortcuts and keeps the native value', async () => {
    const { textarea } = setup({ value: 'hello' });

    select(textarea, 0, 5);
    await fireEvent.keyDown(textarea, { key: 'b', ctrlKey: true });
    await tick();
    expect(textarea.value).toBe('**hello**');

    select(textarea, 2, 7);
    await fireEvent.keyDown(textarea, { key: 'i', metaKey: true });
    await tick();
    expect(textarea.value).toBe('**_hello_**');
  });

  it('runs the link shortcut', async () => {
    const { textarea } = setup({ value: 'docs' });
    select(textarea, 0, 4);

    await fireEvent.keyDown(textarea, { key: 'k', ctrlKey: true });
    await tick();

    expect(textarea.value).toBe('[docs](https://)');
    expect(document.activeElement).toBe(textarea);
  });

  it('pastes only text/plain from the clipboard', async () => {
    const { textarea } = setup({ value: '' });
    select(textarea, 0, 0);

    await fireEvent.paste(textarea, {
      clipboardData: {
        getData: (type: string) => (type === 'text/plain' ? 'plain <b>' : '<b>rich</b>')
      }
    });
    await tick();

    expect(textarea.value).toBe('plain <b>');
    expect(document.activeElement).toBe(textarea);
  });

  it('counts characters, clamps to maxLength and announces the limit politely', async () => {
    const { textarea } = setup({ value: '', maxLength: 5 });

    expect(textarea.getAttribute('maxlength')).toBe('5');
    expect(screen.getByText('0/5')).toBeTruthy();
    expect(screen.getByRole('status').textContent?.trim()).toBe('');

    await fireEvent.input(textarea, { target: { value: 'abcdef' } });
    await tick();

    expect(textarea.value).toBe('abcde');
    expect(screen.getByText('5/5')).toBeTruthy();
    expect(screen.getByRole('status').textContent?.trim()).toBe('Character limit reached');

    await fireEvent.input(textarea, { target: { value: 'abc' } });
    await tick();

    expect(screen.getByText('3/5')).toBeTruthy();
    expect(screen.getByRole('status').textContent?.trim()).toBe('');
  });

  it('forwards input events to the caller', async () => {
    const oninput = vi.fn();
    const { textarea } = setup({ value: '', oninput });

    await fireEvent.input(textarea, { target: { value: 'note' } });

    expect(oninput).toHaveBeenCalledTimes(1);
  });

  it('ignores every command and shortcut while disabled', async () => {
    const { textarea } = setup({ value: 'hello', disabled: true });
    select(textarea, 0, 5);

    for (const name of ['Bold', 'Italic', 'Link', 'Bullet list', 'Quote', 'Code']) {
      await fireEvent.click(screen.getByRole('button', { name }));
    }
    await fireEvent.keyDown(textarea, { key: 'b', ctrlKey: true });
    await tick();

    expect(textarea.disabled).toBe(true);
    expect(textarea.value).toBe('hello');
  });

  it('leaves the value and the caret untouched when the clipboard is empty', async () => {
    const { textarea } = setup({ value: 'hello' });
    select(textarea, 1, 3);

    await fireEvent.paste(textarea, { clipboardData: { getData: () => '' } });
    await tick();

    expect(textarea.value).toBe('hello');
    expect(textarea.selectionStart).toBe(1);
    expect(textarea.selectionEnd).toBe(3);
  });

  it('renders an escaped preview and restores the mounted source with the same value', async () => {
    const { container, textarea } = setup({
      value: '<script>alert(1)</script>\n\n**bold** and [docs](https://example.com)'
    });
    const preview = screen.getByRole('button', { name: 'Preview' });

    expect(preview.getAttribute('aria-pressed')).toBe('false');

    await fireEvent.click(preview);
    await tick();

    const region = container.querySelector('.fw-rich-text__preview-body');
    expect(region?.querySelector('script')).toBeNull();
    expect(region?.querySelector('img')).toBeNull();
    expect(region?.innerHTML).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(region?.innerHTML).toContain('<strong>bold</strong>');
    expect(region?.querySelector('a')?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(preview.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector<HTMLElement>('.fw-rich-text__source')?.style.display).toBe('none');
    expect(textarea.value).toContain('<script>alert(1)</script>');

    await fireEvent.click(preview);
    await tick();

    expect(preview.getAttribute('aria-pressed')).toBe('false');
    expect(container.querySelector<HTMLElement>('.fw-rich-text__source')?.style.display).toBe('');
    expect(textarea.value).toContain('<script>alert(1)</script>');
    expect(document.activeElement).toBe(textarea);
  });
});

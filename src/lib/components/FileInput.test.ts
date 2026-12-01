import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import FileInput from './FileInput.svelte';

function chooseFiles(input: HTMLInputElement, names: string[]) {
  const files = names.map((name) => new File(['content'], name, { type: 'text/plain' }));
  Object.defineProperty(input, 'files', { value: files, configurable: true });
}

describe('FileInput', () => {
  it('names the input from the field label and forwards accept and multiple', () => {
    render(FileInput, {
      props: { label: 'Statement', accept: 'application/pdf', multiple: true }
    });

    const input = screen.getByLabelText('Statement') as HTMLInputElement;

    expect(input.type).toBe('file');
    expect(input.accept).toBe('application/pdf');
    expect(input.multiple).toBe(true);
  });

  it('lists the chosen files and announces the count', async () => {
    render(FileInput, { props: { label: 'Statement', multiple: true } });

    const input = screen.getByLabelText('Statement') as HTMLInputElement;
    chooseFiles(input, ['january.pdf', 'february.pdf']);
    await fireEvent.change(input);
    await tick();

    expect(screen.getByText('2 files chosen')).toBeTruthy();
    expect(screen.getByText('january.pdf')).toBeTruthy();
    expect(screen.getByText('february.pdf')).toBeTruthy();
  });

  it('clears the selection and the native input', async () => {
    render(FileInput, { props: { label: 'Statement' } });

    const input = screen.getByLabelText('Statement') as HTMLInputElement;
    chooseFiles(input, ['january.pdf']);
    await fireEvent.change(input);
    await tick();

    expect(screen.getByText('january.pdf')).toBeTruthy();

    await fireEvent.click(screen.getByRole('button', { name: 'Clear Statement' }));
    await tick();

    expect(screen.queryByText('january.pdf')).toBeNull();
    expect(screen.getByText('No file chosen')).toBeTruthy();
    expect(input.value).toBe('');
  });

  it('disables the picker button and the input together', () => {
    render(FileInput, { props: { label: 'Statement', disabled: true } });

    const input = screen.getByLabelText('Statement') as HTMLInputElement;
    const button = screen.getByRole('button', {
      name: 'Choose file for Statement'
    }) as HTMLButtonElement;

    expect(input.disabled).toBe(true);
    expect(button.disabled).toBe(true);
  });

  it('wires hint and error to the control and marks it invalid', () => {
    render(FileInput, {
      props: { label: 'Statement', hint: 'PDF up to 10 MB.', error: 'The file is too large.' }
    });

    const input = screen.getByLabelText('Statement');
    const hint = screen.getByText('PDF up to 10 MB.');
    const error = screen.getByText('The file is too large.');

    expect(input.getAttribute('aria-describedby')).toBe(`${hint.id} ${error.id}`);
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});

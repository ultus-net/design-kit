import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import TagInput from './TagInput.svelte';

describe('TagInput', () => {
  it('renders the label, the hint and the existing chips', () => {
    render(TagInput, {
      props: { label: 'Tags', hint: 'Add one per row.', values: ['apple'] }
    });

    const input = screen.getByRole('textbox', { name: 'Tags' });
    const hint = screen.getByText('Add one per row.');

    expect(input.getAttribute('aria-describedby')).toBe(hint.getAttribute('id'));
    expect(screen.getByText('apple')).toBeTruthy();
  });

  it('adds a trimmed value on Enter and clears the draft', async () => {
    const onchange = vi.fn();
    render(TagInput, { props: { label: 'Tags', values: ['apple'], onchange } });

    const input = screen.getByRole('textbox') as HTMLInputElement;
    await fireEvent.input(input, { target: { value: '  banana  ' } });
    await fireEvent.keyDown(input, { key: 'Enter' });

    expect(onchange).toHaveBeenLastCalledWith(['apple', 'banana']);
    expect(input.value).toBe('');
    expect(screen.getByText('banana')).toBeTruthy();
  });

  it('adds a value on comma', async () => {
    const onchange = vi.fn();
    render(TagInput, { props: { label: 'Tags', onchange } });

    const input = screen.getByRole('textbox') as HTMLInputElement;
    await fireEvent.input(input, { target: { value: 'beta' } });
    await fireEvent.keyDown(input, { key: ',' });

    expect(onchange).toHaveBeenLastCalledWith(['beta']);
    expect(input.value).toBe('');
  });

  it('ignores a duplicate, including one with surrounding spaces', async () => {
    const onchange = vi.fn();
    render(TagInput, { props: { label: 'Tags', values: ['apple'], onchange } });

    const input = screen.getByRole('textbox') as HTMLInputElement;
    await fireEvent.input(input, { target: { value: ' apple ' } });
    await fireEvent.keyDown(input, { key: 'Enter' });

    expect(onchange).not.toHaveBeenCalled();
    expect(input.value).toBe(' apple ');
    expect(screen.getAllByText('apple')).toHaveLength(1);
  });

  it('removes the last chip on Backspace and any chip through its dismiss control', async () => {
    const onchange = vi.fn();
    render(TagInput, { props: { label: 'Tags', values: ['apple', 'banana'], onchange } });

    const input = screen.getByRole('textbox') as HTMLInputElement;
    await fireEvent.keyDown(input, { key: 'Backspace' });
    expect(onchange).toHaveBeenLastCalledWith(['apple']);
    expect(screen.queryByText('banana')).toBeNull();

    await fireEvent.click(screen.getByRole('button', { name: 'Remove apple' }));
    expect(onchange).toHaveBeenLastCalledWith([]);
    expect(screen.queryByText('apple')).toBeNull();
  });
});

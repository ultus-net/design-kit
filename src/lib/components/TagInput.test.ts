import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import TagInput from './TagInput.svelte';
import BoundFields from './binding.fixture.svelte';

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
    expect(onchange).toHaveBeenCalledTimes(1);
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
    expect(onchange).toHaveBeenCalledTimes(1);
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
    expect(onchange).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('banana')).toBeNull();

    await fireEvent.click(screen.getByRole('button', { name: 'Remove apple' }));
    expect(onchange).toHaveBeenLastCalledWith([]);
    expect(onchange).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('apple')).toBeNull();
  });

  it('reflects an add and a remove through a parent binding', async () => {
    render(BoundFields);

    const input = screen.getByRole('textbox', { name: 'Bound tags' }) as HTMLInputElement;
    expect(screen.getByTestId('tags').textContent).toBe('one');

    await fireEvent.input(input, { target: { value: 'two' } });
    await fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByTestId('tags').textContent).toBe('one,two');

    await fireEvent.click(screen.getByRole('button', { name: 'Remove one' }));
    expect(screen.getByTestId('tags').textContent).toBe('two');
  });

  it('keeps aria-describedby unique across two instances', () => {
    render(TagInput, { props: { label: 'First tags', hint: 'First hint' } });
    render(TagInput, { props: { label: 'Second tags', hint: 'Second hint' } });

    const first = screen.getByRole('textbox', { name: 'First tags' });
    const second = screen.getByRole('textbox', { name: 'Second tags' });

    expect(first.getAttribute('aria-describedby')).toBeTruthy();
    expect(second.getAttribute('aria-describedby')).toBeTruthy();
    expect(first.getAttribute('aria-describedby')).not.toBe(
      second.getAttribute('aria-describedby')
    );
  });
});

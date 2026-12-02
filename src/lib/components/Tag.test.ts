import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import Tag from './Tag.svelte';

describe('Tag', () => {
  it('renders the label without a dismiss button by default', () => {
    render(Tag, { props: { label: 'Read only' } });

    expect(screen.getByText('Read only')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('names the dismiss button after the label', () => {
    render(Tag, { props: { label: 'Status: failing', dismissible: true } });

    expect(screen.getByRole('button', { name: 'Remove Status: failing' })).toBeTruthy();
  });

  it('calls onDismiss when the button is clicked', async () => {
    const onDismiss = vi.fn();
    render(Tag, { props: { label: 'Region: eu-west', dismissible: true, onDismiss } });

    await fireEvent.click(screen.getByRole('button', { name: 'Remove Region: eu-west' }));

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('keeps the glyph out of the accessible name', () => {
    render(Tag, { props: { label: 'Profile: prism', dismissible: true } });

    const button = screen.getByRole('button', { name: 'Remove Profile: prism' });
    expect(button.querySelector('[aria-hidden="true"]')?.textContent).toBe('×');
  });
});

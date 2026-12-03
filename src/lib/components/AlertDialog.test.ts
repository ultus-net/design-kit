import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AlertDialog from './AlertDialog.svelte';

function defineDialogMethods() {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    writable: true,
    value(this: HTMLDialogElement) {
      this.open = true;
    }
  });

  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    writable: true,
    value(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    }
  });
}

beforeEach(defineDialogMethods);

afterEach(() => {
  vi.restoreAllMocks();
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal;
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close;
});

describe('AlertDialog', () => {
  it('renders an alert dialog named by its title', async () => {
    render(AlertDialog, {
      props: {
        id: 'delete-orders',
        title: 'Delete 12 orders',
        description: 'This cannot be undone.',
        open: true
      }
    });
    await tick();

    const dialog = screen.getByRole('alertdialog', { name: 'Delete 12 orders' });
    expect(dialog.getAttribute('aria-describedby')).toBe('delete-orders-description');
    expect(screen.getByText('This cannot be undone.').id).toBe('delete-orders-description');
  });

  it('closes and confirms once', async () => {
    const onconfirm = vi.fn();
    render(AlertDialog, {
      props: { id: 'delete-orders', title: 'Delete 12 orders', open: true, onconfirm }
    });
    await tick();

    await fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(onconfirm).toHaveBeenCalledTimes(1);
    expect((screen.getByRole('alertdialog', { hidden: true }) as HTMLDialogElement).open).toBe(
      false
    );
  });

  it('closes and cancels once', async () => {
    const oncancel = vi.fn();
    render(AlertDialog, {
      props: { id: 'delete-orders', title: 'Delete 12 orders', open: true, oncancel }
    });
    await tick();

    await fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(oncancel).toHaveBeenCalledTimes(1);
    expect((screen.getByRole('alertdialog', { hidden: true }) as HTMLDialogElement).open).toBe(
      false
    );
  });

  it('treats a native close as cancel exactly once', async () => {
    const oncancel = vi.fn();
    render(AlertDialog, {
      props: { id: 'delete-orders', title: 'Delete 12 orders', open: true, oncancel }
    });
    await tick();

    const dialog = screen.getByRole('alertdialog') as HTMLDialogElement;
    dialog.dispatchEvent(new Event('close'));
    await tick();

    expect(oncancel).toHaveBeenCalledTimes(1);
    expect(dialog.open).toBe(false);
  });

  it('accepts custom labels and a danger variant', async () => {
    render(AlertDialog, {
      props: {
        id: 'delete-orders',
        title: 'Delete 12 orders',
        open: true,
        confirmLabel: 'Delete',
        cancelLabel: 'Keep',
        variant: 'danger'
      }
    });
    await tick();

    expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Keep' })).toBeTruthy();
    expect(screen.getByRole('alertdialog').classList.contains('fw-alert-dialog--danger')).toBe(
      true
    );
  });
});

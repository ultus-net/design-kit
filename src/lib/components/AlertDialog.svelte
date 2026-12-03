<script lang="ts">
  import type { Snippet } from 'svelte';
  import Button from './Button.svelte';
  import { syncDialogModal } from './dialog-modal';

  type Variant = 'default' | 'danger';

  interface Props {
    id: string;
    open?: boolean;
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: Variant;
    onconfirm?: () => void;
    oncancel?: () => void;
    children?: Snippet;
  }

  let {
    id,
    open = $bindable(false),
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'default',
    onconfirm,
    oncancel,
    children
  }: Props = $props();

  let element = $state<HTMLDialogElement>();
  let resolved = $state(false);

  const titleId = $derived(`${id}-title`);
  const descriptionId = $derived(`${id}-description`);

  $effect(() => {
    if (open) resolved = false;
    syncDialogModal(element, open);
  });

  function handleConfirm() {
    resolved = true;
    open = false;
    onconfirm?.();
  }

  function handleCancel() {
    resolved = true;
    open = false;
    oncancel?.();
  }

  function handleClose() {
    if (resolved) return;
    resolved = true;
    open = false;
    oncancel?.();
  }
</script>

<dialog
  class="fw-alert-dialog fw-alert-dialog--{variant}"
  bind:this={element}
  role="alertdialog"
  aria-labelledby={titleId}
  aria-describedby={description ? descriptionId : undefined}
  onclose={handleClose}
>
  <div class="fw-alert-dialog__body">
    <h2 id={titleId} class="fw-alert-dialog__title">{title}</h2>
    {#if description}
      <p id={descriptionId} class="fw-alert-dialog__description">{description}</p>
    {/if}
    {#if children}
      {@render children()}
    {/if}
  </div>
  <div class="fw-alert-dialog__actions">
    <Button variant="secondary" onclick={handleCancel}>{cancelLabel}</Button>
    <Button variant={variant === 'danger' ? 'danger' : 'primary'} onclick={handleConfirm}>
      {confirmLabel}
    </Button>
  </div>
</dialog>

<style>
  .fw-alert-dialog {
    padding: 0;
    max-width: min(100% - 2 * var(--fw-space-5), 440px);
    width: 100%;
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-md);
    background: var(--fw-raised);
    color: var(--fw-text);
  }

  .fw-alert-dialog--danger {
    border-top: 3px solid var(--fw-danger);
  }

  .fw-alert-dialog::backdrop {
    background: var(--fw-chrome);
    opacity: 0.6;
  }

  .fw-alert-dialog__body {
    display: grid;
    gap: var(--fw-space-3);
    padding: var(--fw-space-5);
  }

  .fw-alert-dialog__title {
    font-size: var(--fw-font-size-display-3);
    line-height: var(--fw-line-height-display-3);
  }

  .fw-alert-dialog__description {
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xs);
  }

  .fw-alert-dialog__actions {
    display: flex;
    justify-content: end;
    gap: var(--fw-space-2);
    padding: var(--fw-space-3) var(--fw-space-5);
    border-top: 1px solid var(--fw-border);
  }
</style>

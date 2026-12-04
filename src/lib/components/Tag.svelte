<script lang="ts">
  interface Props {
    label: string;
    dismissible?: boolean;
    onDismiss?: () => void;
  }

  let { label, dismissible = false, onDismiss }: Props = $props();
</script>

<span class="fw-tag" class:fw-tag--dismissible={dismissible}>
  <span class="fw-tag__label">{label}</span>
  {#if dismissible}
    <button
      type="button"
      class="fw-tag__dismiss"
      aria-label={`Remove ${label}`}
      onclick={() => onDismiss?.()}
    >
      <span aria-hidden="true">×</span>
    </button>
  {/if}
</span>

<style>
  .fw-tag {
    display: inline-flex;
    align-items: center;
    gap: var(--fw-space-1);
    padding: 2px var(--fw-space-3);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-pill);
    background: var(--fw-sunken);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
    white-space: nowrap;
  }

  /* The dismiss control owns the trailing edge. */
  .fw-tag--dismissible {
    padding-inline-end: var(--fw-space-2);
  }

  .fw-tag__label {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .fw-tag__dismiss {
    display: inline-grid;
    place-content: center;
    width: var(--fw-space-4);
    height: var(--fw-space-4);
    padding: 0;
    border: 0;
    border-radius: var(--fw-radius-pill);
    background: transparent;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: 1;
    cursor: pointer;
  }

  .fw-tag__dismiss:hover {
    background: var(--fw-raised);
    color: var(--fw-text);
  }

  .fw-tag__dismiss:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 1px;
  }
</style>

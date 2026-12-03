<script lang="ts">
  type Size = 'sm' | 'md' | 'lg';

  interface Props {
    size?: Size;
    label?: string;
  }

  let { size = 'md', label = 'Loading' }: Props = $props();
</script>

<span class="fw-spinner fw-spinner--{size}" role="status" aria-label={label}>
  <span class="fw-spinner__ring" aria-hidden="true"></span>
</span>

<style>
  .fw-spinner {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--fw-accent);
  }

  .fw-spinner__ring {
    display: block;
    width: var(--fw-space-5);
    height: var(--fw-space-5);
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: var(--fw-radius-full);
    animation: fw-spinner-spin var(--fw-motion-slow) linear infinite;
  }

  .fw-spinner--sm .fw-spinner__ring {
    width: var(--fw-space-3);
    height: var(--fw-space-3);
  }

  .fw-spinner--lg .fw-spinner__ring {
    width: var(--fw-space-7);
    height: var(--fw-space-7);
    border-width: 3px;
  }

  @keyframes fw-spinner-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fw-spinner__ring {
      animation-duration: 2s;
    }
  }
</style>

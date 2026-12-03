<script lang="ts">
  import type { Snippet } from 'svelte';

  type Variant = 'default' | 'subtle';

  interface Props {
    href: string;
    variant?: Variant;
    external?: boolean;
    class?: string;
    children: Snippet;
    [key: string]: unknown;
  }

  let {
    href,
    variant = 'default',
    external = false,
    class: className = '',
    children,
    ...rest
  }: Props = $props();

  const classes = $derived(['fw-link', `fw-link--${variant}`, className].filter(Boolean).join(' '));
</script>

<a
  {...rest}
  class={classes}
  {href}
  target={external ? '_blank' : undefined}
  rel={external ? 'noreferrer noopener' : undefined}
>
  {@render children()}
</a>

<style>
  .fw-link {
    color: var(--fw-accent);
    font-family: var(--fw-font-body);
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.2em;
    transition:
      color var(--fw-motion-fast) var(--fw-motion-ease),
      text-decoration-thickness var(--fw-motion-fast) var(--fw-motion-ease);
  }

  .fw-link:hover {
    text-decoration-thickness: 2px;
  }

  .fw-link--subtle {
    color: var(--fw-text-muted);
  }

  .fw-link--subtle:hover {
    color: var(--fw-text);
  }

  .fw-link:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .fw-link {
      transition: none;
    }
  }
</style>

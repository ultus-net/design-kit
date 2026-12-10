<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    brand: Snippet;
    children: Snippet;
    nav?: Snippet;
    sidebar?: Snippet;
    sidebarLabel?: string;
    actions?: Snippet;
    height?: 'viewport' | 'content';
  }

  let {
    brand,
    children,
    nav,
    sidebar,
    sidebarLabel = 'Sections',
    actions,
    height = 'viewport'
  }: Props = $props();
</script>

<div class="fw-shell" class:fw-shell--content={height === 'content'}>
  <a class="fw-shell__skip" href="#fw-main">Skip to content</a>
  <header class="fw-shell__chrome">
    <div class="fw-shell__bar">
      <div class="fw-shell__brand">{@render brand()}</div>
      {#if nav}<nav class="fw-shell__nav" aria-label="Primary">{@render nav()}</nav>{/if}
      {#if actions}<div class="fw-shell__actions">{@render actions()}</div>{/if}
    </div>
  </header>
  <div class="fw-shell__body" class:fw-shell__body--with-sidebar={sidebar}>
    {#if sidebar}
      <nav class="fw-shell__sidebar" aria-label={sidebarLabel}>{@render sidebar()}</nav>
    {/if}
    <main class="fw-shell__main" id="fw-main">
      {@render children()}
    </main>
  </div>
</div>

<style>
  .fw-shell {
    min-height: 100vh;
    background: var(--fw-page);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
  }

  .fw-shell--content {
    min-height: 0;
  }

  .fw-shell__skip {
    position: absolute;
    top: var(--fw-space-2);
    left: var(--fw-space-2);
    z-index: 10;
    padding: var(--fw-space-2) var(--fw-space-3);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    transform: translateY(-200%);
  }

  .fw-shell__skip:focus-visible {
    outline: 2px solid var(--fw-focus);
    transform: translateY(0);
  }

  .fw-shell__chrome {
    background: var(--fw-chrome);
    color: var(--fw-chrome-text);
  }

  .fw-shell__bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--fw-space-3) var(--fw-space-5);
    width: min(100%, var(--fw-breakpoint-max));
    margin: 0 auto;
    padding: var(--fw-space-3) var(--fw-space-6);
  }

  .fw-shell__brand {
    display: flex;
    align-items: center;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-display);
    font-size: var(--fw-font-size-display-4);
    line-height: var(--fw-line-height-display-4);
  }

  .fw-shell__brand :global(a) {
    color: inherit;
    text-decoration: none;
  }

  .fw-shell__nav {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--fw-space-1) var(--fw-space-4);
    min-width: 0;
  }

  .fw-shell__nav :global(a) {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
    color: inherit;
  }

  .fw-shell__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--fw-space-2);
  }

  .fw-shell__body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    width: min(100%, var(--fw-breakpoint-max));
    margin: 0 auto;
  }

  .fw-shell__body--with-sidebar {
    grid-template-columns: minmax(0, 14rem) minmax(0, 1fr);
  }

  .fw-shell__sidebar {
    display: grid;
    align-content: start;
    gap: var(--fw-space-1);
    padding: var(--fw-space-6);
    border-inline-end: 1px solid var(--fw-border);
    background: var(--fw-raised);
  }

  .fw-shell__sidebar :global(a) {
    display: flex;
    align-items: center;
    min-height: 32px;
    padding: 0 var(--fw-space-2);
    color: inherit;
    text-decoration: none;
  }

  .fw-shell__sidebar :global(a[aria-current]) {
    background: var(--fw-accent-tint);
    color: var(--fw-text);
  }

  .fw-shell__main {
    width: min(100%, var(--fw-breakpoint-max));
    margin: 0 auto;
    padding: var(--fw-space-6);
  }

  @media (max-width: 767px) {
    .fw-shell__bar {
      padding: var(--fw-space-2) var(--fw-space-4);
    }

    .fw-shell__body--with-sidebar {
      grid-template-columns: minmax(0, 1fr);
    }

    .fw-shell__sidebar {
      padding: var(--fw-space-4);
      border-inline-end: 0;
      border-block-end: 1px solid var(--fw-border);
    }

    .fw-shell__main {
      padding: var(--fw-space-4);
    }
  }
</style>

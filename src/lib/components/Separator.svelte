<script lang="ts">
  interface Props {
    orientation?: 'horizontal' | 'vertical';
    decorative?: boolean;
  }

  let { orientation = 'horizontal', decorative = false }: Props = $props();
</script>

<hr
  class="fw-separator"
  class:fw-separator--vertical={orientation === 'vertical'}
  role={decorative ? 'presentation' : undefined}
  aria-orientation={decorative ? undefined : orientation}
  aria-hidden={decorative ? 'true' : undefined}
/>

<style>
  .fw-separator {
    width: 100%;
    height: 0;
    margin: var(--fw-space-4) 0;
    border: 0;
    border-top: 1px solid var(--fw-border);
  }

  .fw-separator--vertical {
    width: 0;
    height: auto;
    min-height: var(--fw-space-8);
    margin: 0 var(--fw-space-4);
    border-top: 0;
    border-left: 1px solid var(--fw-border);
  }
</style>

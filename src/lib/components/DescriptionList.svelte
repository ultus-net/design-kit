<script lang="ts">
  interface DescriptionItem {
    term: string;
    description: string;
  }

  interface Props {
    items: DescriptionItem[];
    layout?: 'stacked' | 'inline';
  }

  let { items, layout = 'stacked' }: Props = $props();
</script>

<dl class="fw-desc" class:fw-desc--inline={layout === 'inline'}>
  {#each items as item (item.term)}
    <div class="fw-desc__row">
      <dt class="fw-desc__term">{item.term}</dt>
      <dd class="fw-desc__value">{item.description}</dd>
    </div>
  {/each}
</dl>

<style>
  .fw-desc {
    display: grid;
    gap: var(--fw-space-3);
    margin: 0;
    font-family: var(--fw-font-body);
  }

  .fw-desc__row {
    display: grid;
    grid-template-columns: 10rem minmax(0, 1fr);
    gap: var(--fw-space-3);
  }

  .fw-desc__term {
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xxs);
  }

  .fw-desc__value {
    margin: 0;
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-desc--inline .fw-desc__row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--fw-space-2);
  }

  .fw-desc--inline .fw-desc__term::after {
    content: ':';
  }

  @media (max-width: 767px) {
    .fw-desc:not(.fw-desc--inline) .fw-desc__row {
      grid-template-columns: minmax(0, 1fr);
      gap: var(--fw-space-1);
    }
  }
</style>

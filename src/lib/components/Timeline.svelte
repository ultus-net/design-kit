<script lang="ts">
  interface TimelineItem {
    id: string;
    title: string;
    time?: string;
    body?: string;
  }

  interface Props {
    items: TimelineItem[];
    label?: string;
  }

  let { items, label }: Props = $props();
</script>

<ol class="fw-timeline" aria-label={label}>
  {#each items as item (item.id)}
    <li class="fw-timeline__item">
      <span class="fw-timeline__marker" aria-hidden="true"></span>
      <div class="fw-timeline__content">
        <div class="fw-timeline__head">
          <p class="fw-timeline__title">{item.title}</p>
          {#if item.time}<time class="fw-timeline__time">{item.time}</time>{/if}
        </div>
        {#if item.body}<p class="fw-timeline__body">{item.body}</p>{/if}
      </div>
    </li>
  {/each}
</ol>

<style>
  .fw-timeline {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
    font-family: var(--fw-font-body);
  }

  .fw-timeline__item {
    position: relative;
    display: grid;
    grid-template-columns: var(--fw-space-3) minmax(0, 1fr);
    column-gap: var(--fw-space-3);
    padding-bottom: var(--fw-space-5);
  }

  .fw-timeline__item:last-child {
    padding-bottom: 0;
  }

  .fw-timeline__item::before {
    content: '';
    position: absolute;
    top: var(--fw-space-4);
    bottom: 0;
    left: calc(var(--fw-space-3) / 2 - 1px);
    width: 1px;
    background: var(--fw-border);
  }

  .fw-timeline__item:last-child::before {
    display: none;
  }

  .fw-timeline__marker {
    width: var(--fw-space-3);
    height: var(--fw-space-3);
    margin-top: 2px;
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-pill);
    background: var(--fw-raised);
  }

  .fw-timeline__content {
    display: grid;
    gap: var(--fw-space-1);
    min-width: 0;
  }

  .fw-timeline__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--fw-space-3);
  }

  .fw-timeline__title {
    margin: 0;
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-body-xs);
  }

  .fw-timeline__time {
    flex: none;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .fw-timeline__body {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

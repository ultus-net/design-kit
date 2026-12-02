<script lang="ts">
  import Tag from '$lib/components/Tag.svelte';

  const all = ['Status: failing', 'Profile: prism', 'Region: eu-west'];
  let filters = $state([...all]);

  function remove(label: string) {
    filters = filters.filter((filter) => filter !== label);
  }

  function reset() {
    filters = [...all];
  }
</script>

<div class="demo-stack">
  <div class="row">
    {#each filters as filter (filter)}
      <Tag label={filter} dismissible onDismiss={() => remove(filter)} />
    {/each}
    <Tag label="Read only" />
  </div>
  <button type="button" class="reset" onclick={reset}>Reset filters</button>
  <p class="note">
    The first three tags are dismissible; the last is a static label. Dismissing one removes it
    from the row.
  </p>
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-4);
    max-width: 34rem;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--fw-space-2);
    min-height: var(--fw-space-8);
  }

  .reset {
    justify-self: start;
    padding: var(--fw-space-2) var(--fw-space-3);
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-sm);
    background: var(--fw-raised);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    cursor: pointer;
  }

  .reset:focus-visible {
    outline: 2px solid var(--fw-focus);
    outline-offset: 2px;
  }

  .note {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

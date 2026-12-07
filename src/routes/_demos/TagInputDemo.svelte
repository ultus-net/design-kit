<script lang="ts">
  import TagInput from '$lib/components/TagInput.svelte';

  let values = $state(['Status: failing', 'Region: eu-west']);
</script>

<div class="demo">
  <TagInput
    label="Filters"
    hint="Use Enter or a comma to add, and Backspace to remove the last filter."
    bind:values
    placeholder="Add a filter"
  />
  <p class="note">{values.length} active filters</p>
</div>

<style>
  .demo {
    display: grid;
    gap: var(--fw-space-2);
    max-width: 30rem;
  }

  .note {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

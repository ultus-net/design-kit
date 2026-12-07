<script lang="ts">
  import Button from '$lib/components/Button.svelte';
  import PageHeader from '$lib/components/PageHeader.svelte';

  let saved = $state(false);
</script>

<div class="demo-frame">
  <PageHeader
    eyebrow="Billing"
    title="Invoices"
    lede="A page header carries the eyebrow, the title, the lede and an optional action row."
    level={2}
  >
    {#snippet actions()}
      <Button size="sm" variant="secondary" onclick={() => (saved = !saved)}>
        {saved ? 'Exported' : 'Export'}
      </Button>
      <Button size="sm">New invoice</Button>
    {/snippet}
  </PageHeader>
</div>

<style>
  .demo-frame {
    padding: var(--fw-space-5);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-md);
    background: var(--fw-page);
  }
</style>

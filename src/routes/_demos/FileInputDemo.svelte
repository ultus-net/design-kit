<script lang="ts">
  import FileInput from '$lib/components/FileInput.svelte';
</script>

<div class="demo-stack">
  <FileInput label="Statement" accept="application/pdf" hint="One PDF, up to 10 MB." />
  <FileInput
    label="Supporting documents"
    accept="application/pdf,image/*"
    multiple
    hint="Choose every document that applies."
  />
  <FileInput label="Contract" accept="application/pdf" error="A signed copy is required." />
  <FileInput label="Locked archive" accept=".zip" disabled hint="Set by the workspace." />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-6);
    max-width: 30rem;
  }
</style>

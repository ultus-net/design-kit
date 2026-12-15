<script lang="ts">
  import RichTextEditor from '$lib/components/RichTextEditor.svelte';

  let notes = $state('**Bold** and _italic_ on one line.\n\n- A list item\n- Another item\n\n> A quoted remark.');
  let summary = $state('');
</script>

<div class="demo-stack">
  <RichTextEditor label="Release notes" bind:value={notes} rows={8} />
  <RichTextEditor
    label="Ticket note"
    maxLength={120}
    placeholder="Write a note in Markdown."
    bind:value={summary}
    rows={3}
  />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-5);
  }
</style>

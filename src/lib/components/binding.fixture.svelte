<script lang="ts">
  import SearchField from './SearchField.svelte';
  import TagInput from './TagInput.svelte';

  let query = $state('alpha');
  let tags = $state(['one']);
</script>

<SearchField label="Bound search" bind:value={query} />
<p data-testid="query">{query}</p>

<TagInput label="Bound tags" bind:values={tags} />
<p data-testid="tags">{tags.join(',')}</p>

<script lang="ts">
  import SegmentedControl from '$lib/components/SegmentedControl.svelte';

  let density = $state('compact');
  let range = $state('week');
  let locked = $state('read');
  let channel = $state('');

  const densityOptions = [
    { value: 'compact', label: 'Compact' },
    { value: 'default', label: 'Default' },
    { value: 'roomy', label: 'Roomy' }
  ];

  const rangeOptions = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'quarter', label: 'Quarter', disabled: true }
  ];

  const lockedOptions = [
    { value: 'read', label: 'Read' },
    { value: 'write', label: 'Write' }
  ];
</script>

<div class="demo-stack">
  <SegmentedControl
    label="Density"
    bind:value={density}
    options={densityOptions}
    name="density"
    hint="Sets row height in dense tools."
  />
  <SegmentedControl
    label="Range"
    bind:value={range}
    options={rangeOptions}
    hint="Quarterly reports are generated elsewhere."
  />
  <SegmentedControl label="Access" bind:value={locked} options={lockedOptions} disabled />
  <SegmentedControl
    label="Channel"
    bind:value={channel}
    options={densityOptions}
    error="Pick a channel before publishing."
  />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-6);
    max-width: 32rem;
  }
</style>

<script lang="ts">
  import Timeline from '$lib/components/Timeline.svelte';

  const events = [
    {
      id: 'queued',
      title: 'Import queued',
      time: '10:42:01',
      body: '42 orders entered the queue from the carrier feed.'
    },
    {
      id: 'held',
      title: 'Address check held three orders',
      time: '10:42:05',
      body: 'A human needs to confirm the delivery lines.'
    },
    {
      id: 'passed',
      title: 'Contrast gate passed',
      time: '10:42:07',
      body: '186 colour pairs across every profile and mode.'
    },
    {
      id: 'published',
      title: 'Site published'
    }
  ];
</script>

<div class="demo-wrapper">
  <Timeline items={events} label="Run history" />
</div>

<style>
  .demo-wrapper {
    max-width: 34rem;
  }
</style>

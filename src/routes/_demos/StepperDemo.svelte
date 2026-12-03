<script lang="ts">
  import Stepper from '$lib/components/Stepper.svelte';

  const steps = [
    { id: 'details', label: 'Details', description: 'Account and contact' },
    { id: 'review', label: 'Review', description: 'Check the summary' },
    { id: 'confirm', label: 'Confirm', description: 'Submit the request' }
  ];
</script>

<div class="demo-stack">
  <Stepper label="Onboarding progress" steps={steps} current="review" />
  <Stepper label="Compact progress" steps={steps} current="details" orientation="vertical" />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-6);
    max-width: 720px;
  }
</style>

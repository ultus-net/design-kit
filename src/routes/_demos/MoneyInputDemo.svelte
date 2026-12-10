<script lang="ts">
  import MoneyInput from '$lib/components/MoneyInput.svelte';

  let dealValue = $state(250000);
  let currency = $state('USD');
</script>

<div class="demo-stack">
  <MoneyInput
    label="Deal value"
    bind:value={dealValue}
    bind:currency={currency}
    hint="Held in minor units, so the value never drifts."
  />
  <p class="readout">Minor units: <strong>{dealValue}</strong></p>
  <MoneyInput label="Monthly recurring revenue" value={129900} currency="EUR" locale="en-US" />
  <MoneyInput
    label="Annual contract"
    value={4800000}
    currency="JPY"
    hint="A zero-decimal currency renders no cents."
  />
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-5);
    max-width: 30rem;
  }

  .readout {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .readout strong {
    color: var(--fw-text);
    font-family: var(--fw-font-mono);
    font-weight: var(--fw-weight-semibold);
  }
</style>

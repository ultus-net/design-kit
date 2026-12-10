<script lang="ts">
  import MoneyInput from './MoneyInput.svelte';

  let amount = $state(123456);
  let currency = $state('USD');
</script>

<MoneyInput label="Deal value" bind:value={amount} bind:currency={currency} hint="Held in minor units." />
<p data-testid="amount">{amount}</p>
<p data-testid="currency">{currency}</p>

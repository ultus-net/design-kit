<script lang="ts">
  import Card from '$lib/components/Card.svelte';
  import PageHeader from '$lib/components/PageHeader.svelte';
</script>

<PageHeader
  eyebrow="Examples"
  title="Composed pages"
  lede="Illustrative scenes built from public components only. They show how the pieces fit together and are not exported from the package."
/>

<div class="examples-grid">
  <Card title="Operations">
    <p class="examples-card__body">
      A fulfilment dashboard: live counts in <code>Stat</code>, a queue in <code>Table</code>, a
      capacity <code>Meter</code> and a <code>Timeline</code> of recent events, all inside
      <code>AppShell</code>.
    </p>
    <a href="/examples/operations">Open the Operations scene</a>
  </Card>
  <Card title="Intake">
    <p class="examples-card__body">
      A receiving flow: a <code>Stepper</code> tracks the delivery, <code>NumberInput</code> counts
      each line, and <code>AlertDialog</code> confirms the post before stock updates.
    </p>
    <a href="/examples/intake">Open the Intake scene</a>
  </Card>
  <Card title="Settings">
    <p class="examples-card__body">
      A workspace settings page: <code>Tabs</code> separate general, notification and access
      panels, with <code>Switch</code>, <code>RadioGroup</code>, a member <code>Table</code> and a
      destructive confirmation.
    </p>
    <a href="/examples/settings">Open the Settings scene</a>
  </Card>
  <Card title="Orders">
    <p class="examples-card__body">
      An orders console: <code>Stat</code> rows for posted, failed and matched lines, a
      <code>Switch</code>-filtered runs <code>Table</code>, and a run detail with
      <code>DescriptionList</code>, <code>Stepper</code> and <code>Accordion</code> behind
      <code>Tabs</code>.
    </p>
    <a href="/examples/orders">Open the Orders scene</a>
  </Card>
  <Card title="Sales">
    <p class="examples-card__body">
      A sales dashboard: revenue and conversion in <code>Stat</code>, targets in
      <code>Progress</code>, channel shares in <code>Meter</code>, top products in
      <code>Table</code> and the latest sales in <code>Timeline</code>.
    </p>
    <a href="/examples/sales">Open the Sales scene</a>
  </Card>
  <Card title="Sign in">
    <p class="examples-card__body">
      A company-email entry: an <code>Input</code> gate rejects a personal domain, a
      <code>Button</code> sends the link and an <code>Alert</code> reports the sent state, all inside
      <code>AppShell</code>.
    </p>
    <a href="/examples/sign-in">Open the Sign in scene</a>
  </Card>
</div>

<style>
  .examples-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
    gap: var(--fw-space-4);
  }

  .examples-card__body {
    margin: 0 0 var(--fw-space-3);
  }
</style>

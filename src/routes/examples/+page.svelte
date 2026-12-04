<script lang="ts">
  import Card from '$lib/components/Card.svelte';
</script>

<header class="examples-head">
  <p class="examples-head__eyebrow">Examples</p>
  <h1 class="examples-head__title">Composed pages</h1>
  <p class="examples-head__lede">
    Illustrative scenes built from public components only. They show how the pieces fit together
    and are not exported from the package.
  </p>
</header>

<div class="examples-grid">
  <Card title="Operations">
    <p class="examples-card__body">
      A fulfilment dashboard: live counts in <code>Stat</code>, a queue in <code>Table</code>, a
      capacity <code>Meter</code> and a <code>Timeline</code> of recent events, all inside
      <code>AppShell</code>.
    </p>
    <a class="examples-card__link" href="/examples/operations">Open the Operations scene</a>
  </Card>
  <Card title="Intake">
    <p class="examples-card__body">
      A receiving flow: a <code>Stepper</code> tracks the delivery, <code>NumberInput</code> counts
      each line, and <code>AlertDialog</code> confirms the post before stock updates.
    </p>
    <a class="examples-card__link" href="/examples/intake">Open the Intake scene</a>
  </Card>
  <Card title="Settings">
    <p class="examples-card__body">
      A workspace settings page: <code>Tabs</code> separate general, notification and access
      panels, with <code>Switch</code>, <code>RadioGroup</code>, a member <code>Table</code> and a
      destructive confirmation.
    </p>
    <a class="examples-card__link" href="/examples/settings">Open the Settings scene</a>
  </Card>
  <Card title="Orders">
    <p class="examples-card__body">
      An orders console: <code>Stat</code> rows for posted, failed and matched lines, a
      <code>Switch</code>-filtered runs <code>Table</code>, and a run detail with
      <code>DescriptionList</code>, <code>Stepper</code> and <code>Accordion</code> behind
      <code>Tabs</code>.
    </p>
    <a class="examples-card__link" href="/examples/orders">Open the Orders scene</a>
  </Card>
  <Card title="Sales">
    <p class="examples-card__body">
      A sales dashboard: revenue and conversion in <code>Stat</code>, targets in
      <code>Progress</code>, channel shares in <code>Meter</code>, top products in
      <code>Table</code> and the latest sales in <code>Timeline</code>.
    </p>
    <a class="examples-card__link" href="/examples/sales">Open the Sales scene</a>
  </Card>
</div>

<style>
  .examples-head {
    display: grid;
    gap: var(--fw-space-2);
    max-width: 60ch;
    margin-block-end: var(--fw-space-6);
  }

  .examples-head__eyebrow {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    font-weight: var(--fw-weight-semibold);
    letter-spacing: var(--fw-tracking-caps);
    text-transform: uppercase;
  }

  .examples-head__title {
    margin: 0;
    font-family: var(--fw-font-display);
    font-size: var(--fw-font-size-display-2);
    line-height: var(--fw-line-height-display-2);
  }

  .examples-head__lede {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .examples-grid {
    display: grid;
    gap: var(--fw-space-4);
    max-width: 48rem;
  }

  .examples-card__body {
    margin: 0 0 var(--fw-space-3);
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .examples-card__body code {
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
  }

  .examples-card__link {
    color: var(--fw-accent);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    font-weight: var(--fw-weight-semibold);
  }
</style>

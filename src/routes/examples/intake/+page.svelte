<script lang="ts">
  import Alert from '$lib/components/Alert.svelte';
  import AlertDialog from '$lib/components/AlertDialog.svelte';
  import AppShell from '$lib/components/AppShell.svelte';
  import Badge from '$lib/components/Badge.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import DatePicker from '$lib/components/DatePicker.svelte';
  import FileInput from '$lib/components/FileInput.svelte';
  import Input from '$lib/components/Input.svelte';
  import NumberInput from '$lib/components/NumberInput.svelte';
  import Select from '$lib/components/Select.svelte';
  import Stat from '$lib/components/Stat.svelte';
  import Stepper from '$lib/components/Stepper.svelte';

  type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'review';

  interface Line {
    reference: string;
    item: string;
    ordered: number;
    counted: number;
  }

  interface Variance {
    variant: Tone;
    label: string;
  }

  // Fixed sample data. No clock, no fetch, so prerender and hydration agree.
  let lines = $state<Line[]>([
    { reference: 'FW-2011', item: 'Blueprint grid', ordered: 12, counted: 12 },
    { reference: 'FW-2012', item: 'Prussian ground', ordered: 8, counted: 8 },
    { reference: 'FW-2013', item: 'Graph paper', ordered: 4, counted: 3 },
    { reference: 'FW-2014', item: 'Drafting film', ordered: 6, counted: 6 }
  ]);

  let supplier = $state('Omoro Paper');
  let reference = $state('PO-2048');
  let dock = $state('3');
  let expected = $state('2026-12-05');
  let confirmOpen = $state(false);
  let posted = $state(false);

  const dockOptions = [
    { value: '1', label: 'Dock 1' },
    { value: '2', label: 'Dock 2' },
    { value: '3', label: 'Dock 3' }
  ];

  const steps = [
    { id: 'booked', label: 'Booked', description: 'PO-2048 raised' },
    { id: 'arrived', label: 'Arrived', description: 'Dock 3, 08:40' },
    { id: 'counting', label: 'Counting', description: 'Compare each line' },
    { id: 'posted', label: 'Posted', description: 'Stock updated' }
  ];

  const current = $derived(posted ? 'posted' : 'counting');
  const differences = $derived(lines.filter((line) => line.counted !== line.ordered));
  const matched = $derived(lines.length - differences.length);
  const unitsShort = $derived(
    differences.reduce((total, line) => total + Math.max(0, line.ordered - line.counted), 0)
  );
  const reviewLabel = $derived(
    differences.length === 1 ? '1 line needs review' : `${differences.length} lines need review`
  );

  const status = $derived<{ variant: Tone; label: string }>(
    posted
      ? { variant: 'success', label: 'Posted' }
      : differences.length
        ? { variant: 'warning', label: 'Needs review' }
        : { variant: 'info', label: 'Draft' }
  );

  function lineVariance(line: Line): Variance {
    const delta = line.counted - line.ordered;
    if (delta === 0) return { variant: 'success', label: 'Matched' };
    if (delta < 0) return { variant: 'warning', label: `Short ${Math.abs(delta)}` };
    return { variant: 'info', label: `Over ${delta}` };
  }

  function postIntake() {
    posted = true;
  }
</script>

{#snippet brand()}
  <a href="/examples">Design Kit <span class="intake-brand__divider">/</span> Intake</a>
{/snippet}

{#snippet shellNav()}
  <a href="#shipment">Shipment</a>
  <a href="#lines">Lines</a>
  <a href="#checks">Checks</a>
{/snippet}

{#snippet shellActions()}
  <Button variant="secondary" size="sm" href="#lines">Review lines</Button>
{/snippet}

<AppShell {brand} nav={shellNav} actions={shellActions}>
  <div class="intake">
    <Breadcrumbs items={[{ label: 'Examples', href: '/examples' }, { label: 'Intake' }]} />

    <header class="intake-head">
      <div class="intake-head__text">
        <h1 class="intake-head__title">Intake</h1>
        <p class="intake-head__lede">
          Receive PO-2048, count each line against the delivery note, then post the stock.
        </p>
      </div>
      <Badge variant={status.variant}>{status.label}</Badge>
    </header>

    <Stepper label="Intake progress" {steps} {current} />

    <div class="intake-columns">
      <div class="intake-main">
        <div id="shipment">
          <Card title="Shipment">
            <div class="intake-fields">
              <Input label="Supplier" bind:value={supplier} />
              <Input label="PO reference" bind:value={reference} />
              <Select label="Dock" options={dockOptions} bind:value={dock} />
              <DatePicker label="Expected" bind:value={expected} />
            </div>
            <div class="intake-file">
              <FileInput
                label="Delivery note"
                accept="image/*,application/pdf"
                hint="The scene names the file and does not upload it."
              />
            </div>
          </Card>
        </div>

        <div id="lines">
          <Card title="Lines to count">
            <ul class="intake-lines">
              {#each lines as line (line.reference)}
                {@const variance = lineVariance(line)}
                <li class="intake-line">
                  <div class="intake-line__meta">
                    <p class="intake-line__ref">{line.reference}</p>
                    <p class="intake-line__ordered">Ordered {line.ordered}</p>
                  </div>
                  <NumberInput
                    label={line.item}
                    bind:value={line.counted}
                    min={0}
                    max={999}
                    disabled={posted}
                  />
                  <span class="intake-line__variance">
                    <Badge variant={variance.variant}>{variance.label}</Badge>
                  </span>
                </li>
              {/each}
            </ul>
          </Card>
        </div>
      </div>

      <div class="intake-side" id="checks">
        <Card title="Checks" fill>
          <div class="intake-checks">
            <Stat label="Lines matched" value={`${matched}/${lines.length}`} delta="Against the note" tone={differences.length ? 'warning' : 'success'} />
            <Stat label="Units short" value={unitsShort} delta={unitsShort ? 'Raise a claim' : 'No claim'} tone={unitsShort ? 'warning' : 'success'} />
            <Stat label="Dock" value={dock} delta="Receiving bay" tone="neutral" />

            {#if posted}
              <Alert variant="success" title="Intake posted">
                The count is locked and stock has been updated.
              </Alert>
            {:else if differences.length}
              <Alert variant="warning" title={reviewLabel}>
                Adjust the counts or post with a variance. The variance stays on the record.
              </Alert>
            {:else}
              <Alert variant="success" title="Every line matches">
                The count matches the delivery note, so the intake can be posted.
              </Alert>
            {/if}

            <Button block disabled={posted} onclick={() => (confirmOpen = true)}>
              Post intake
            </Button>
          </div>
        </Card>
      </div>
    </div>
  </div>
</AppShell>

<AlertDialog
  id="post-intake"
  title="Post this intake?"
  description="Stock will increase for every counted line and the variance stays on the record."
  confirmLabel="Post intake"
  bind:open={confirmOpen}
  onconfirm={postIntake}
/>

<style>
  .intake {
    display: grid;
    gap: var(--fw-space-5);
  }

  .intake-brand__divider {
    color: var(--fw-text-muted);
  }

  .intake-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--fw-space-4);
    margin-block-end: var(--fw-space-3);
  }

  .intake-head__text {
    display: grid;
    gap: var(--fw-space-2);
    max-width: 60ch;
  }

  .intake-head__title {
    margin: 0;
    font-family: var(--fw-font-display);
    font-size: var(--fw-font-size-display-2);
    line-height: var(--fw-line-height-display-2);
  }

  .intake-head__lede {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .intake-columns {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: var(--fw-space-4);
  }

  .intake-main {
    display: grid;
    gap: var(--fw-space-4);
  }

  .intake-side {
    display: grid;
  }

  .intake-fields {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
    gap: var(--fw-space-4);
  }

  .intake-file {
    margin-block-start: var(--fw-space-4);
  }

  .intake-lines {
    display: grid;
    gap: var(--fw-space-4);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .intake-line {
    display: grid;
    grid-template-columns: 7rem minmax(0, 1fr) auto;
    align-items: end;
    gap: var(--fw-space-3);
  }

  .intake-line__meta {
    display: grid;
    gap: var(--fw-space-1);
    padding-block-end: var(--fw-space-3);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .intake-line__ref {
    margin: 0;
    color: var(--fw-text);
  }

  .intake-line__ordered {
    margin: 0;
    color: var(--fw-text-muted);
  }

  .intake-line__variance {
    padding-block-end: var(--fw-space-3);
  }

  .intake-checks {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: space-between;
    /* The gap is the floor; space-between spreads the surplus evenly. */
    gap: var(--fw-space-4);
  }

  @media (max-width: 900px) {
    .intake-columns {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 520px) {
    .intake-line {
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: start;
    }

    .intake-line__meta {
      grid-column: 1 / -1;
      padding-block-end: 0;
    }

    .intake-line__variance {
      padding-block-end: 0;
    }
  }
</style>

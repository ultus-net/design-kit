<script lang="ts">
  import Accordion from '$lib/components/Accordion.svelte';
  import AppShell from '$lib/components/AppShell.svelte';
  import Badge from '$lib/components/Badge.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import DescriptionList from '$lib/components/DescriptionList.svelte';
  import EmptyState from '$lib/components/EmptyState.svelte';
  import SegmentedControl from '$lib/components/SegmentedControl.svelte';
  import Stat from '$lib/components/Stat.svelte';
  import Stepper from '$lib/components/Stepper.svelte';
  import Switch from '$lib/components/Switch.svelte';
  import Table from '$lib/components/Table.svelte';
  import Tabs from '$lib/components/Tabs.svelte';

  type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'review';

  interface WindowStats {
    label: string;
    caption: string;
    posted: number;
    failed: number;
    matched: string;
    emails: number;
    processed: number;
    filtered: number;
    rejected: number;
    overCredit: number;
    protected: number;
  }

  interface Run {
    id: string;
    time: string;
    sender: string;
    subject: string;
    result: string;
    tone: Tone;
    comment: string;
  }

  interface Match {
    id: string;
    item: string;
    input: string;
    matched: string;
    status: string;
    tone: Tone;
    qty: number;
  }

  // Fixed sample data. No clock, no fetch, so prerender and hydration agree.
  const windows: Record<string, WindowStats> = {
    today: {
      label: 'Today',
      caption: "Today's runs",
      posted: 128,
      failed: 4,
      matched: '92%',
      emails: 146,
      processed: 132,
      filtered: 9,
      rejected: 4,
      overCredit: 2,
      protected: 126
    },
    week: {
      label: 'This week',
      caption: "This week's runs",
      posted: 604,
      failed: 11,
      matched: '94%',
      emails: 681,
      processed: 622,
      filtered: 48,
      rejected: 11,
      overCredit: 6,
      protected: 598
    },
    month: {
      label: 'This month',
      caption: "This month's runs",
      posted: 2418,
      failed: 37,
      matched: '93%',
      emails: 2712,
      processed: 2496,
      filtered: 187,
      rejected: 37,
      overCredit: 19,
      protected: 2384
    }
  };

  const rangeOptions = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' }
  ];

  const runs: Run[] = [
    {
      id: 'r1',
      time: '09:42',
      sender: 'orders@omoro-paper.example',
      subject: 'PO-2048 blueprint grid',
      result: 'Posted',
      tone: 'success',
      comment: 'Every line matched and the stock was posted.'
    },
    {
      id: 'r2',
      time: '09:38',
      sender: 'sales@northwind.example',
      subject: 'PO-2047 drafting film',
      result: 'Posted',
      tone: 'success',
      comment: 'Three lines posted and one held as a backorder.'
    },
    {
      id: 'r3',
      time: '09:31',
      sender: 'buyer@oxide.example',
      subject: 'PO-2046 oxide wash',
      result: 'Review',
      tone: 'review',
      comment: '4 lines need a product match before the run can post.'
    },
    {
      id: 'r4',
      time: '09:24',
      sender: 'accounts@ledger.example',
      subject: 'PO-2045 ledger tape',
      result: 'Rejected',
      tone: 'danger',
      comment:
        'The sender is over its credit limit, so the whole order is held until finance releases it. The buyer has been told and the PO stays on the run list.'
    },
    {
      id: 'r5',
      time: '09:18',
      sender: 'ops@whiteprint.example',
      subject: 'PO-2044 whiteprint roll',
      result: 'Cancelled',
      tone: 'neutral',
      comment: 'Cancelled by the sender six minutes after delivery.'
    }
  ];

  const matches: Match[] = [
    {
      id: 'm1',
      item: 'Blueprint grid',
      input: 'BLU-GRID-12',
      matched: 'Blueprint grid',
      status: 'Matched',
      tone: 'success',
      qty: 4
    },
    {
      id: 'm2',
      item: 'Prussian ground',
      input: 'PRUS-GRND-08',
      matched: 'Prussian ground',
      status: 'Matched',
      tone: 'success',
      qty: 2
    },
    {
      id: 'm3',
      item: 'Graph paper',
      input: 'GRAPH-PPR-4',
      matched: 'Graph paper',
      status: 'Matched',
      tone: 'success',
      qty: 2
    },
    {
      id: 'm4',
      item: 'Drafting film',
      input: 'DRAFT-FILM',
      matched: 'Drafting film',
      status: 'Needs review',
      tone: 'warning',
      qty: 4
    },
    {
      id: 'm5',
      item: 'Oxide wash',
      input: 'OXIDE-WASH',
      matched: 'Oxide wash',
      status: 'Matched',
      tone: 'success',
      qty: 3
    }
  ];

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'run', label: 'Run detail' }
  ];

  const pipelineSteps = [
    { id: 'ingest', label: 'Ingest', description: 'Email received' },
    { id: 'match', label: 'Match', description: 'Products matched' },
    { id: 'post', label: 'Post', description: 'Lines posted' },
    { id: 'complete', label: 'Complete', description: 'Run closed' }
  ];

  const summaryItems = [
    { term: 'Created', description: '2026-12-04 09:31' },
    { term: 'Updated', description: '2026-12-04 09:36' },
    { term: 'PO', description: 'PO-2046' },
    { term: 'Lines', description: '12' },
    { term: 'Sales order', description: 'SO-1180' },
    { term: 'Ticket', description: 'TCK-88' },
    { term: 'Customer', description: 'Oxide Supply' },
    { term: 'Sender', description: 'buyer@oxide.example' },
    { term: 'Subject', description: 'PO-2046 oxide wash' }
  ];

  const outputItems = [
    { term: 'Result', description: 'Posted with review' },
    { term: 'Posted lines', description: '8' },
    { term: 'Failed lines', description: '4' },
    { term: 'Cancelled lines', description: '0' }
  ];

  const eventItems = [
    { id: 'ingest', title: 'Email ingested' },
    { id: 'match', title: 'Product match' },
    { id: 'post', title: 'Posted' }
  ];

  let tab = $state('dashboard');
  let range = $state('today');
  let showCancelled = $state(false);
  let openEvents = $state(['ingest']);

  const stats = $derived(windows[range]);
  const visibleRuns = $derived(
    showCancelled ? runs : runs.filter((run) => run.result !== 'Cancelled')
  );
  const reviewRuns = runs.filter((run) => run.result === 'Review').length;
</script>

{#snippet brand()}
  <a href="/examples">Design Kit <span class="orders-brand__divider">/</span> Orders</a>
{/snippet}

{#snippet shellActions()}
  <Button variant="secondary" size="sm" href="#runs">Review runs</Button>
{/snippet}

{#snippet pipelineAction()}
  <Badge variant="warning">4 lines need review</Badge>
{/snippet}

<AppShell brand={brand} actions={shellActions}>
  <div class="orders">
    <Breadcrumbs items={[{ label: 'Examples', href: '/examples' }, { label: 'Orders' }]} />

    <header class="orders-head">
      <div class="orders-head__text">
        <h1 class="orders-head__title">Orders</h1>
        <p class="orders-head__lede">
          An intake console for emailed purchase orders: what posted, what needs a person, and
          where a run stopped.
        </p>
      </div>
      <Badge variant={reviewRuns ? 'warning' : 'success'}>
        {reviewRuns ? 'Attention' : 'All posted'}
      </Badge>
    </header>

    <Tabs {tabs} bind:value={tab} label="Orders sections">
      {#snippet children({ id })}
        {#if id === 'dashboard'}
          <div class="orders-panel">
            <div class="orders-window">
              <SegmentedControl label="Report window" options={rangeOptions} bind:value={range} />
              <p class="orders-window__note">Showing {stats.label.toLowerCase()}.</p>
            </div>

            <section class="orders-stats orders-stats--hero" aria-label="Run figures">
              <Stat label="Orders posted" value={stats.posted} delta="Auto-posted" tone="success" />
              <Stat label="Orders failed" value={stats.failed} delta="Needs review" tone="warning" />
              <Stat
                label="Lines auto-matched"
                value={stats.matched}
                delta="Across all runs"
                tone="success"
              />
            </section>

            <section class="orders-stats" aria-label="Intake figures">
              <Stat label="Customer emails" value={stats.emails} delta="In the inbox" tone="neutral" />
              <Stat label="Processed" value={stats.processed} delta="Parsed cleanly" tone="info" />
              <Stat label="Filtered out" value={stats.filtered} delta="Not a PO" tone="neutral" />
              <Stat label="Rejected" value={stats.rejected} delta="Blocked" tone="danger" />
              <Stat
                label="Over credit limit"
                value={stats.overCredit}
                delta="Held for finance"
                tone="warning"
              />
              <Stat
                label="Orders protected"
                value={stats.protected}
                delta="Guarded by rules"
                tone="success"
              />
            </section>

            <div id="runs">
              <Card title="Runs">
                <div class="orders-runs-head">
                  <p class="orders-runs-note">{stats.caption}. One run needs a product match.</p>
                  <Switch label="Show cancelled" bind:checked={showCancelled} />
                </div>
                <Table caption={stats.caption}>
                  <thead>
                    <tr>
                      <th scope="col">Time</th>
                      <th scope="col">Sender</th>
                      <th scope="col">Subject</th>
                      <th scope="col">Result</th>
                      <th scope="col">Comments</th>
                    </tr>
                  </thead>
                  <tbody>
                    {#each visibleRuns as run (run.id)}
                      <tr>
                        <td><span class="orders-time">{run.time}</span></td>
                        <td>{run.sender}</td>
                        <td>{run.subject}</td>
                        <td><Badge variant={run.tone}>{run.result}</Badge></td>
                        <td class="orders-comment">{run.comment}</td>
                      </tr>
                    {/each}
                  </tbody>
                </Table>
              </Card>
            </div>
          </div>
        {:else}
          <div class="orders-panel">
            <div class="orders-detail-bar">
              <Button variant="secondary" size="sm" onclick={() => (tab = 'dashboard')}>
                Back to dashboard
              </Button>
              <p class="orders-detail-bar__ref">Run 2046</p>
            </div>

            <div class="orders-detail-grid">
              <Card title="Summary">
                <DescriptionList items={summaryItems} />
              </Card>
              <Card title="Output">
                <DescriptionList items={outputItems} layout="inline" />
              </Card>
            </div>

            <Card title="Evidence">
              <EmptyState
                title="No allocation evidence"
                description="This run has not recorded a warehouse allocation yet. Evidence appears once the stock is reserved."
              />
            </Card>

            <Card title="Pipeline" actions={pipelineAction}>
              <Stepper label="Run pipeline" steps={pipelineSteps} current="complete" />
            </Card>

            <Card title="Events">
              <Accordion items={eventItems} label="Run events" bind:openIds={openEvents}>
                {#snippet children({ id })}
                  {#if id === 'ingest'}
                    <DescriptionList
                      layout="inline"
                      items={[
                        { term: 'Received', description: '2026-12-04 09:31' },
                        { term: 'Sender', description: 'buyer@oxide.example' },
                        { term: 'Subject', description: 'PO-2046 oxide wash' },
                        { term: 'Attachments', description: 'PO-2046.pdf' }
                      ]}
                    />
                  {:else if id === 'match'}
                    <DescriptionList
                      layout="inline"
                      items={[
                        { term: 'Matched', description: '8 of 12 lines' },
                        { term: 'Needs review', description: '4 lines' },
                        { term: 'Method', description: 'Supplier catalogue rule' },
                        { term: 'Rule', description: 'Oxide products by code' }
                      ]}
                    />
                    <div class="orders-match">
                      <Table caption="Product matches">
                        <thead>
                          <tr>
                            <th scope="col">Item</th>
                            <th scope="col">Input</th>
                            <th scope="col">Matched</th>
                            <th scope="col">Status</th>
                            <th scope="col" class="is-numeric">Qty</th>
                          </tr>
                        </thead>
                        <tbody>
                          {#each matches as match (match.id)}
                            <tr>
                              <td>{match.item}</td>
                              <td><span class="orders-time">{match.input}</span></td>
                              <td>{match.matched}</td>
                              <td><Badge variant={match.tone}>{match.status}</Badge></td>
                              <td class="is-numeric">{match.qty}</td>
                            </tr>
                          {/each}
                        </tbody>
                      </Table>
                    </div>
                  {:else}
                    <DescriptionList
                      layout="inline"
                      items={[
                        { term: 'Result', description: 'Posted with review' },
                        { term: 'Posted', description: '8 lines' },
                        { term: 'Failed', description: '4 lines' },
                        { term: 'Posted at', description: '2026-12-04 09:36' }
                      ]}
                    />
                  {/if}
                {/snippet}
              </Accordion>
            </Card>
          </div>
        {/if}
      {/snippet}
    </Tabs>
  </div>
</AppShell>

<style>
  .orders {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--fw-space-5);
  }

  .orders-brand__divider {
    color: var(--fw-text-muted);
  }

  .orders-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--fw-space-4);
  }

  .orders-head__text {
    display: grid;
    gap: var(--fw-space-2);
    max-width: 58ch;
  }

  .orders-head__title {
    margin: 0;
    font-family: var(--fw-font-display);
    font-size: var(--fw-font-size-display-2);
    line-height: var(--fw-line-height-display-2);
  }

  .orders-head__lede {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .orders-panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--fw-space-4);
    min-width: 0;
  }

  .orders-panel > * {
    min-width: 0;
  }

  .orders-window {
    display: grid;
    gap: var(--fw-space-2);
    min-width: 15rem;
  }

  .orders-window__note {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .orders-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: var(--fw-space-3);
  }

  .orders-stats--hero {
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  }

  .orders-runs-head {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: var(--fw-space-3);
    margin-block-end: var(--fw-space-3);
  }

  .orders-runs-note {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .orders-time {
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
  }

  .orders-comment {
    min-width: 16rem;
  }

  .orders-detail-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--fw-space-3);
  }

  .orders-detail-bar__ref {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
  }

  .orders-detail-grid {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: var(--fw-space-4);
  }

  .orders-match {
    margin-block-start: var(--fw-space-3);
  }

  @media (max-width: 900px) {
    .orders-detail-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .orders-window {
      min-width: 0;
      inline-size: 100%;
    }
  }
</style>

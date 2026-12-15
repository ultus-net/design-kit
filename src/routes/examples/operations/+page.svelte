<script lang="ts">
  import AppShell from '$lib/components/AppShell.svelte';
  import Badge from '$lib/components/Badge.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Meter from '$lib/components/Meter.svelte';
  import Pagination from '$lib/components/Pagination.svelte';
  import Progress from '$lib/components/Progress.svelte';
  import SegmentedControl from '$lib/components/SegmentedControl.svelte';
  import Stat from '$lib/components/Stat.svelte';
  import Table from '$lib/components/Table.svelte';
  import Timeline from '$lib/components/Timeline.svelte';
  import UserMenu from '$lib/components/UserMenu.svelte';

  type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'review';

  interface Order {
    reference: string;
    item: string;
    status: string;
    tone: Tone;
    qty: number;
    total: string;
  }

  interface WindowStats {
    label: string;
    open: number;
    picking: number;
    shipped: number;
    backorders: number;
    onTime: string;
  }

  interface Event {
    id: string;
    title: string;
    time: string;
    body: string;
  }

  // Fixed sample data. No clock, no fetch, so prerender and hydration agree.
  const windows: Record<string, WindowStats> = {
    today: { label: 'Today', open: 42, picking: 18, shipped: 126, backorders: 4, onTime: '98.2%' },
    week: { label: 'This week', open: 96, picking: 31, shipped: 604, backorders: 12, onTime: '97.6%' },
    month: { label: 'This month', open: 214, picking: 47, shipped: 2418, backorders: 21, onTime: '98.1%' }
  };

  const rangeOptions = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' }
  ];

  const sections = [
    { id: 'queue', label: 'Queue' },
    { id: 'capacity', label: 'Capacity' },
    { id: 'events', label: 'Events' }
  ];

  const accountItems = [
    { id: 'profile', label: 'Profile' },
    { id: 'settings', label: 'Settings' },
    { id: 'signout', label: 'Sign out' }
  ];

  const orders: Order[] = [
    { reference: 'FW-1042', item: 'Blueprint grid', status: 'Shipped', tone: 'success', qty: 2, total: '£1,280' },
    { reference: 'FW-1043', item: 'Prussian ground', status: 'Picking', tone: 'info', qty: 10, total: '£640' },
    { reference: 'FW-1041', item: 'Blueprint grid', status: 'Packed', tone: 'neutral', qty: 1, total: '£0' },
    { reference: 'FW-1044', item: 'Graph paper', status: 'Backorder', tone: 'warning', qty: 2, total: '£320' },
    { reference: 'FW-1045', item: 'Oxide wash', status: 'Shipped', tone: 'success', qty: 5, total: '£980' },
    { reference: 'FW-1046', item: 'Ledger tape', status: 'Backorder', tone: 'warning', qty: 12, total: '£240' },
    { reference: 'FW-1047', item: 'Whiteprint roll', status: 'Review', tone: 'review', qty: 3, total: '£510' },
    { reference: 'FW-1048', item: 'Drafting film', status: 'Blocked', tone: 'danger', qty: 8, total: '£760' },
    { reference: 'FW-1049', item: 'Grid template', status: 'Shipped', tone: 'success', qty: 4, total: '£420' },
    { reference: 'FW-1050', item: 'Ink cartridge', status: 'Picking', tone: 'info', qty: 24, total: '£1,080' },
    { reference: 'FW-1051', item: 'Marker set', status: 'Packed', tone: 'neutral', qty: 6, total: '£180' },
    { reference: 'FW-1052', item: 'Scale rule', status: 'Shipped', tone: 'success', qty: 9, total: '£540' }
  ];

  const events: Event[] = [
    { id: 'e1', title: 'Wave 18 released', time: '09:41', body: '42 orders handed to the floor.' },
    { id: 'e2', title: 'Backorder raised', time: '09:12', body: 'FW-1046 needs stock before Friday.' },
    { id: 'e3', title: 'Carrier picked up', time: '08:55', body: '604 parcels left the dock.' },
    { id: 'e4', title: 'Shift started', time: '06:00', body: 'Two pickers and one packer on the floor.' }
  ];

  const pageSize = 4;

  let range = $state('today');
  let page = $state(1);
  let activeSection = $state('queue');

  const stats = $derived(windows[range]);
  const pageCount = Math.ceil(orders.length / pageSize);
  const visibleOrders = $derived(orders.slice((page - 1) * pageSize, page * pageSize));
</script>

{#snippet brand()}
  <a href="/examples">Design Kit <span class="ops-brand__divider">/</span> Operations</a>
{/snippet}

{#snippet shellSidebar()}
  {#each sections as section (section.id)}
    <a
      href="#{section.id}"
      aria-current={activeSection === section.id ? 'location' : undefined}
      onclick={() => (activeSection = section.id)}
    >
      {section.label}
    </a>
  {/each}
{/snippet}

{#snippet shellActions()}
  <Button variant="secondary" size="sm" href="#queue">Review queue</Button>
  <UserMenu name="Ada Lovelace" email="ada@example.com" items={accountItems} />
{/snippet}

<AppShell
  brand={brand}
  sidebar={shellSidebar}
  sidebarLabel="Operations sections"
  actions={shellActions}
>
  <div class="ops">
    <Breadcrumbs items={[{ label: 'Examples', href: '/examples' }, { label: 'Operations' }]} />

    <header class="ops-head">
      <div class="ops-head__text">
        <h1 class="ops-head__title">Operations</h1>
        <p class="ops-head__lede">
          A fulfilment desk for the day: what is open, what is moving, and where the floor is
          running short.
        </p>
      </div>
      <div class="ops-head__range">
        <SegmentedControl label="Report window" options={rangeOptions} bind:value={range} />
        <p class="ops-head__note">Showing {stats.label.toLowerCase()}.</p>
      </div>
    </header>

    <section class="ops-stats" aria-label="Key figures">
      <Stat label="Open orders" value={stats.open} delta="Due today" tone="info" />
      <Stat label="In picking" value={stats.picking} delta="On the floor" tone="neutral" />
      <Stat label="Shipped" value={stats.shipped} delta="+12% vs prior" tone="success" />
      <Stat label="Backorders" value={stats.backorders} delta="Needs attention" tone="warning" />
      <Stat label="On time" value={stats.onTime} delta="Target 97%" tone="success" />
    </section>

    <div class="ops-columns">
      <div id="queue">
        <Card title="Order queue">
          <Table caption="Orders in flight">
            <thead>
              <tr>
                <th scope="col">Reference</th>
                <th scope="col">Item</th>
                <th scope="col">Status</th>
                <th scope="col" class="is-numeric">Qty</th>
                <th scope="col" class="is-numeric">Total</th>
              </tr>
            </thead>
            <tbody>
              {#each visibleOrders as order (order.reference)}
                <tr>
                  <td><span class="ops-ref">{order.reference}</span></td>
                  <td>{order.item}</td>
                  <td><Badge variant={order.tone}>{order.status}</Badge></td>
                  <td class="is-numeric">{order.qty}</td>
                  <td class="is-numeric">{order.total}</td>
                </tr>
              {/each}
            </tbody>
          </Table>
          <div class="ops-pagination">
            <Pagination {page} {pageCount} onPageChange={(next) => (page = next)} label="Order pages" />
          </div>
        </Card>
      </div>

      <Card title="Floor capacity">
        <div class="ops-capacity" id="capacity">
          <div class="ops-gauge">
            <div class="ops-gauge__head">
              <span>Pick rate</span>
              <span class="ops-gauge__value">82%</span>
            </div>
            <Meter label="Pick rate" value={82} max={100} low={60} high={100} optimum={100} valueText="82 percent" />
          </div>
          <div class="ops-gauge">
            <div class="ops-gauge__head">
              <span>Pack rate</span>
              <span class="ops-gauge__value">64%</span>
            </div>
            <Meter label="Pack rate" value={64} max={100} low={70} high={100} optimum={100} valueText="64 percent" />
          </div>
          <div class="ops-gauge">
            <div class="ops-gauge__head">
              <span>Shift progress</span>
              <span class="ops-gauge__value">68%</span>
            </div>
            <Progress label="Shift progress" value={68} max={100} />
          </div>
          <p class="ops-note">
            Packing is below the 70% floor. Move one picker to packing before the midday cutoff.
          </p>
        </div>
      </Card>
    </div>

    <Card title="Recent events">
      <div id="events">
        <Timeline items={events} label="Recent operations events" />
      </div>
    </Card>
  </div>
</AppShell>

<style>
  .ops {
    display: grid;
    gap: var(--fw-space-5);
  }

  .ops-brand__divider {
    color: var(--fw-text-muted);
  }

  .ops-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--fw-space-4);
    margin-block-end: var(--fw-space-3);
  }

  .ops-head__text {
    display: grid;
    gap: var(--fw-space-2);
    max-width: 60ch;
  }

  .ops-head__title {
    margin: 0;
    font-family: var(--fw-font-display);
    font-size: var(--fw-font-size-display-2);
    line-height: var(--fw-line-height-display-2);
  }

  .ops-head__lede {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .ops-head__range {
    display: grid;
    gap: var(--fw-space-2);
    min-width: 15rem;
  }

  .ops-head__note {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .ops-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: var(--fw-space-3);
  }

  .ops-columns {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: var(--fw-space-4);
  }

  .ops-ref {
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
  }

  .ops-pagination {
    margin-block-start: var(--fw-space-3);
  }

  .ops-capacity {
    display: grid;
    gap: var(--fw-space-4);
  }

  .ops-gauge {
    display: grid;
    gap: var(--fw-space-2);
  }

  .ops-gauge__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
  }

  .ops-gauge__value {
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
  }

  .ops-note {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  @media (max-width: 900px) {
    .ops-columns {
      grid-template-columns: minmax(0, 1fr);
    }

    .ops-head__range {
      min-width: 0;
      inline-size: 100%;
    }
  }
</style>

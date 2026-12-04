<script lang="ts">
  import AppShell from '$lib/components/AppShell.svelte';
  import Badge from '$lib/components/Badge.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Meter from '$lib/components/Meter.svelte';
  import Progress from '$lib/components/Progress.svelte';
  import SegmentedControl from '$lib/components/SegmentedControl.svelte';
  import Stat from '$lib/components/Stat.svelte';
  import Table from '$lib/components/Table.svelte';
  import Timeline from '$lib/components/Timeline.svelte';

  interface Product {
    id: string;
    name: string;
    category: string;
    units: string;
    revenue: string;
  }

  interface Channel {
    id: string;
    label: string;
    share: number;
  }

  interface Sale {
    id: string;
    title: string;
    time: string;
    body: string;
  }

  interface SalesWindow {
    label: string;
    revenue: number;
    revenueLabel: string;
    revenueTarget: number;
    revenueTargetLabel: string;
    orders: number;
    conversion: string;
    average: string;
    units: number;
    unitsLabel: string;
    unitsTarget: number;
    unitsTargetLabel: string;
    newCustomers: number;
    repeatCustomers: number;
    refunds: string;
    discounts: string;
    products: Product[];
    channels: Channel[];
    sales: Sale[];
  }

  // Fixed sample data. No clock, no fetch, so prerender and hydration agree.
  const windows: Record<string, SalesWindow> = {
    today: {
      label: 'Today',
      revenue: 48210,
      revenueLabel: '£48,210',
      revenueTarget: 52000,
      revenueTargetLabel: '£52,000',
      orders: 382,
      conversion: '3.8%',
      average: '£126',
      units: 1284,
      unitsLabel: '1,284',
      unitsTarget: 1500,
      unitsTargetLabel: '1,500',
      newCustomers: 48,
      repeatCustomers: 86,
      refunds: '£1,240',
      discounts: '£2,180',
      products: [
        { id: 'p1', name: 'Blueprint grid', category: 'Paper', units: '412', revenue: '£18,540' },
        { id: 'p2', name: 'Prussian ground', category: 'Ink', units: '286', revenue: '£12,870' },
        { id: 'p3', name: 'Graph paper', category: 'Paper', units: '214', revenue: '£6,420' },
        { id: 'p4', name: 'Drafting film', category: 'Film', units: '168', revenue: '£5,040' },
        { id: 'p5', name: 'Oxide wash', category: 'Ink', units: '132', revenue: '£3,960' }
      ],
      channels: [
        { id: 'direct', label: 'Direct', share: 46 },
        { id: 'marketplace', label: 'Marketplace', share: 34 },
        { id: 'retail', label: 'Retail', share: 20 }
      ],
      sales: [
        { id: 's1', title: 'Order SO-1180', time: '09:52', body: 'Oxide Supply · £1,280' },
        { id: 's2', title: 'Refund SO-1176', time: '09:31', body: 'Northwind · £240 returned' },
        { id: 's3', title: 'Order SO-1179', time: '09:18', body: 'Omoro Paper · £640' },
        { id: 's4', title: 'Order SO-1178', time: '08:55', body: 'Ledger Works · £420' }
      ]
    },
    week: {
      label: 'This week',
      revenue: 286400,
      revenueLabel: '£286,400',
      revenueTarget: 300000,
      revenueTargetLabel: '£300,000',
      orders: 2246,
      conversion: '4.1%',
      average: '£128',
      units: 7912,
      unitsLabel: '7,912',
      unitsTarget: 8400,
      unitsTargetLabel: '8,400',
      newCustomers: 312,
      repeatCustomers: 504,
      refunds: '£7,480',
      discounts: '£13,200',
      products: [
        { id: 'p1', name: 'Blueprint grid', category: 'Paper', units: '2,884', revenue: '£129,780' },
        { id: 'p2', name: 'Prussian ground', category: 'Ink', units: '2,002', revenue: '£90,090' },
        { id: 'p3', name: 'Graph paper', category: 'Paper', units: '1,498', revenue: '£44,940' },
        { id: 'p4', name: 'Drafting film', category: 'Film', units: '1,176', revenue: '£35,280' },
        { id: 'p5', name: 'Oxide wash', category: 'Ink', units: '924', revenue: '£27,720' }
      ],
      channels: [
        { id: 'direct', label: 'Direct', share: 44 },
        { id: 'marketplace', label: 'Marketplace', share: 36 },
        { id: 'retail', label: 'Retail', share: 20 }
      ],
      sales: [
        { id: 's1', title: 'Order SO-1240', time: 'Mon 09:12', body: 'Oxide Supply · £2,840' },
        { id: 's2', title: 'Order SO-1239', time: 'Mon 08:46', body: 'Omoro Paper · £1,920' },
        { id: 's3', title: 'Refund SO-1231', time: 'Sun 16:20', body: 'Ledger Works · £560 returned' },
        { id: 's4', title: 'Order SO-1238', time: 'Sun 14:05', body: 'Northwind · £880' }
      ]
    },
    month: {
      label: 'This month',
      revenue: 1184000,
      revenueLabel: '£1,184,000',
      revenueTarget: 1200000,
      revenueTargetLabel: '£1,200,000',
      orders: 9142,
      conversion: '3.6%',
      average: '£130',
      units: 31480,
      unitsLabel: '31,480',
      unitsTarget: 33000,
      unitsTargetLabel: '33,000',
      newCustomers: 1240,
      repeatCustomers: 2016,
      refunds: '£29,600',
      discounts: '£54,800',
      products: [
        { id: 'p1', name: 'Blueprint grid', category: 'Paper', units: '11,536', revenue: '£519,120' },
        { id: 'p2', name: 'Prussian ground', category: 'Ink', units: '8,008', revenue: '£360,360' },
        { id: 'p3', name: 'Graph paper', category: 'Paper', units: '5,992', revenue: '£179,760' },
        { id: 'p4', name: 'Drafting film', category: 'Film', units: '4,704', revenue: '£141,120' },
        { id: 'p5', name: 'Oxide wash', category: 'Ink', units: '3,696', revenue: '£110,880' }
      ],
      channels: [
        { id: 'direct', label: 'Direct', share: 41 },
        { id: 'marketplace', label: 'Marketplace', share: 38 },
        { id: 'retail', label: 'Retail', share: 21 }
      ],
      sales: [
        { id: 's1', title: 'Order SO-1462', time: 'Dec 4', body: 'Omoro Paper · £4,120' },
        { id: 's2', title: 'Order SO-1461', time: 'Dec 4', body: 'Northwind · £2,480' },
        { id: 's3', title: 'Refund SO-1402', time: 'Dec 3', body: 'Oxide Supply · £1,840 returned' },
        { id: 's4', title: 'Order SO-1460', time: 'Dec 3', body: 'Ledger Works · £1,260' }
      ]
    }
  };

  const periodOptions = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' }
  ];

  let period = $state('today');

  const stats = $derived(windows[period]);
</script>

{#snippet brand()}
  <a href="/examples">Design Kit <span class="sales-brand__divider">/</span> Sales</a>
{/snippet}

{#snippet shellActions()}
  <Button variant="secondary" size="sm" href="#top-products">Top products</Button>
{/snippet}

<AppShell brand={brand} actions={shellActions}>
  <div class="sales">
    <Breadcrumbs items={[{ label: 'Examples', href: '/examples' }, { label: 'Sales' }]} />

    <header class="sales-head">
      <div class="sales-head__text">
        <h1 class="sales-head__title">Sales</h1>
        <p class="sales-head__lede">
          A trading summary: revenue against target, what sold, where it sold, and the latest
          orders and refunds.
        </p>
      </div>
      <div class="sales-head__range">
        <SegmentedControl label="Sales period" options={periodOptions} bind:value={period} />
        <p class="sales-head__note">Showing {stats.label.toLowerCase()}.</p>
      </div>
    </header>

    <section class="sales-stats sales-stats--hero" aria-label="Sales figures">
      <Stat label="Revenue" value={stats.revenueLabel} delta="Gross sales" tone="success" />
      <Stat label="Orders" value={stats.orders} delta="Paid orders" tone="info" />
      <Stat label="Conversion" value={stats.conversion} delta="Session to order" tone="neutral" />
    </section>

    <section class="sales-stats" aria-label="Trading figures">
      <Stat label="Average order" value={stats.average} delta="Per paid order" tone="neutral" />
      <Stat label="Units sold" value={stats.unitsLabel} delta="All channels" tone="neutral" />
      <Stat label="New customers" value={stats.newCustomers} delta="First order" tone="success" />
      <Stat label="Repeat customers" value={stats.repeatCustomers} delta="Returning" tone="info" />
      <Stat label="Refunds" value={stats.refunds} delta="Returned" tone="danger" />
      <Stat label="Discounts" value={stats.discounts} delta="Promotions" tone="warning" />
    </section>

    <div class="sales-columns">
      <Card title="Targets">
        <div class="sales-targets">
          <div class="sales-target">
            <div class="sales-target__head">
              <span>Revenue</span>
              <span class="sales-target__value">
                {stats.revenueLabel} of {stats.revenueTargetLabel}
              </span>
            </div>
            <Progress label="Revenue to target" value={stats.revenue} max={stats.revenueTarget} />
          </div>
          <div class="sales-target">
            <div class="sales-target__head">
              <span>Units</span>
              <span class="sales-target__value">
                {stats.unitsLabel} of {stats.unitsTargetLabel}
              </span>
            </div>
            <Progress label="Units to target" value={stats.units} max={stats.unitsTarget} />
          </div>
          <p class="sales-targets__note">
            Both targets close at the end of the period. Nothing here writes back.
          </p>
        </div>
      </Card>

      <Card title="Channels">
        <div class="sales-channels">
          {#each stats.channels as channel (channel.id)}
            <div class="sales-channel">
              <div class="sales-channel__head">
                <span>{channel.label}</span>
                <span class="sales-channel__value">{channel.share}%</span>
              </div>
              <Meter
                label={`${channel.label} share`}
                value={channel.share}
                max={100}
                valueText={`${channel.share} percent`}
              />
            </div>
          {/each}
        </div>
      </Card>
    </div>

    <div id="top-products">
      <Card title="Top products">
        <Table caption="Top products">
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Category</th>
              <th scope="col" class="is-numeric">Units</th>
              <th scope="col" class="is-numeric">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {#each stats.products as product (product.id)}
              <tr>
                <td>{product.name}</td>
                <td><Badge variant="neutral">{product.category}</Badge></td>
                <td class="is-numeric">{product.units}</td>
                <td class="is-numeric">{product.revenue}</td>
              </tr>
            {/each}
          </tbody>
        </Table>
      </Card>
    </div>

    <Card title="Recent sales">
      <Timeline items={stats.sales} label="Recent sales" />
    </Card>
  </div>
</AppShell>

<style>
  .sales {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--fw-space-5);
  }

  .sales-brand__divider {
    color: var(--fw-text-muted);
  }

  .sales-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--fw-space-4);
    margin-block-end: var(--fw-space-3);
  }

  .sales-head__text {
    display: grid;
    gap: var(--fw-space-2);
    max-width: 60ch;
  }

  .sales-head__title {
    margin: 0;
    font-family: var(--fw-font-display);
    font-size: var(--fw-font-size-display-2);
    line-height: var(--fw-line-height-display-2);
  }

  .sales-head__lede {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .sales-head__range {
    display: grid;
    gap: var(--fw-space-2);
    min-width: 15rem;
  }

  .sales-head__note {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .sales-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: var(--fw-space-3);
  }

  .sales-stats--hero {
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  }

  .sales-columns {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: var(--fw-space-4);
  }

  .sales-targets {
    display: grid;
    gap: var(--fw-space-4);
  }

  .sales-target {
    display: grid;
    gap: var(--fw-space-2);
  }

  .sales-target__head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
  }

  .sales-target__value {
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
  }

  .sales-targets__note {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .sales-channels {
    display: grid;
    gap: var(--fw-space-4);
  }

  .sales-channel {
    display: grid;
    gap: var(--fw-space-2);
  }

  .sales-channel__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--fw-space-2);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
  }

  .sales-channel__value {
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
  }

  @media (max-width: 900px) {
    .sales-columns {
      grid-template-columns: minmax(0, 1fr);
    }

    .sales-head__range {
      min-width: 0;
      inline-size: 100%;
    }
  }
</style>

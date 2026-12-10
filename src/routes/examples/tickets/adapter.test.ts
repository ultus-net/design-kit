import { describe, expect, it } from 'vitest';
import { TicketAdapterError, type Ticket } from './adapter';
import { MockTicketAdapter } from './mock';

const NOW = '2026-12-07T12:00:00.000Z';

type Seed = NonNullable<ConstructorParameters<typeof MockTicketAdapter>[0]>;

function makeSeed(now: () => string = () => NOW): Seed {
  return {
    now,
    tickets: [
      {
        id: 't1',
        subject: 'Blueprint grid',
        requesterEmail: 'buyer@oxide.example',
        status: 'open',
        priority: 'normal',
        queueId: 'orders',
        assigneeId: 'a1',
        createdAt: '2026-12-01T09:00:00.000Z',
        updatedAt: '2026-12-03T10:00:00.000Z',
        messageIds: ['m1'],
        tags: ['order']
      },
      {
        id: 't2',
        subject: 'Drafting film',
        requesterEmail: 'ops@northwind.example',
        status: 'pending',
        priority: 'high',
        queueId: 'orders',
        assigneeId: null,
        createdAt: '2026-12-02T09:00:00.000Z',
        updatedAt: '2026-12-04T10:00:00.000Z',
        messageIds: [],
        tags: ['film']
      },
      {
        id: 't3',
        subject: 'Invoice mismatch',
        requesterEmail: 'accounts@ledger.example',
        status: 'resolved',
        priority: 'high',
        queueId: 'finance',
        assigneeId: 'a2',
        createdAt: '2026-12-03T09:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
        messageIds: ['m2'],
        tags: []
      },
      {
        id: 't4',
        subject: 'Stock count',
        requesterEmail: 'stock@whiteprint.example',
        status: 'closed',
        priority: 'low',
        queueId: 'inventory',
        assigneeId: null,
        createdAt: '2026-12-05T09:00:00.000Z',
        updatedAt: '2026-12-02T10:00:00.000Z',
        messageIds: [],
        tags: ['stock']
      }
    ],
    messages: [
      {
        id: 'm1',
        ticketId: 't1',
        authorId: 'a1',
        body: 'Stock is available.',
        internalNote: false,
        createdAt: '2026-12-01T10:00:00.000Z'
      },
      {
        id: 'm2',
        ticketId: 't3',
        authorId: 'a2',
        body: 'Refund issued.',
        internalNote: true,
        createdAt: '2026-12-03T10:00:00.000Z'
      }
    ],
    agents: [
      { id: 'a1', name: 'Alice', email: 'alice@oxide.example' },
      { id: 'a2', name: 'Bob', email: 'bob@oxide.example' }
    ],
    queues: [
      { id: 'orders', name: 'Order tickets' },
      { id: 'finance', name: 'Finance' },
      { id: 'inventory', name: 'Inventory' }
    ]
  };
}

function makeAdapter(now?: () => string): MockTicketAdapter {
  return new MockTicketAdapter(makeSeed(now));
}

function ids(tickets: Ticket[]): string[] {
  return tickets.map((ticket) => ticket.id);
}

describe('MockTicketAdapter.listTickets', () => {
  it('filters by queue alone', async () => {
    const adapter = makeAdapter();
    expect(ids(await adapter.listTickets({ queueId: 'orders' }))).toEqual(['t2', 't1']);
  });

  it('filters by status set alone', async () => {
    const adapter = makeAdapter();
    expect(ids(await adapter.listTickets({ status: ['resolved', 'closed'] }))).toEqual([
      't4',
      't3'
    ]);
  });

  it('filters by priority set alone', async () => {
    const adapter = makeAdapter();
    expect(ids(await adapter.listTickets({ priority: ['high'] }))).toEqual(['t2', 't3']);
  });

  it('filters by assignee alone', async () => {
    const adapter = makeAdapter();
    expect(ids(await adapter.listTickets({ assigneeId: 'a1' }))).toEqual(['t1']);
  });

  it('treats a null assignee as unassigned', async () => {
    const adapter = makeAdapter();
    expect(ids(await adapter.listTickets({ assigneeId: null }))).toEqual(['t2', 't4']);
  });

  it('searches subject and requester email without case sensitivity', async () => {
    const adapter = makeAdapter();
    expect(ids(await adapter.listTickets({ search: 'film' }))).toEqual(['t2']);
    expect(ids(await adapter.listTickets({ search: 'LEDGER' }))).toEqual(['t3']);
  });

  it('applies an inclusive createdAt range', async () => {
    const adapter = makeAdapter();
    expect(
      ids(
        await adapter.listTickets({
          from: '2026-12-02T00:00:00.000Z',
          to: '2026-12-03T09:00:00.000Z'
        })
      )
    ).toEqual(['t2', 't3']);
    expect(
      ids(
        await adapter.listTickets({
          from: '2026-12-01T09:00:00.000Z',
          to: '2026-12-01T09:00:00.000Z'
        })
      )
    ).toEqual(['t1']);
  });

  it('composes two filters', async () => {
    const adapter = makeAdapter();
    expect(
      ids(await adapter.listTickets({ queueId: 'orders', status: ['open'] }))
    ).toEqual(['t1']);
    expect(
      ids(await adapter.listTickets({ priority: ['high'], search: 'ledger' }))
    ).toEqual(['t3']);
    expect(
      ids(await adapter.listTickets({ status: ['open', 'pending'], assigneeId: null }))
    ).toEqual(['t2']);
  });

  it('sorts by updatedAt descending', async () => {
    const adapter = makeAdapter();
    expect(ids(await adapter.listTickets())).toEqual(['t2', 't1', 't4', 't3']);
  });

  it('returns cloned records', async () => {
    const adapter = makeAdapter();
    const [first] = await adapter.listTickets({ queueId: 'orders' });
    if (first === undefined) throw new Error('Expected a ticket.');

    first.tags.push('mutated');
    first.messageIds.push('mutated');

    const stored = await adapter.getTicket('t2');
    expect(stored.tags).toEqual(['film']);
    expect(stored.messageIds).toEqual([]);
  });
});

describe('MockTicketAdapter lookups', () => {
  it('returns a ticket by id', async () => {
    const adapter = makeAdapter();
    const ticket = await adapter.getTicket('t3');
    expect(ticket.subject).toBe('Invoice mismatch');
    expect(ticket.requesterEmail).toBe('accounts@ledger.example');
  });

  it('rejects an unknown id with a typed not_found error', async () => {
    const adapter = makeAdapter();
    await expect(adapter.getTicket('missing')).rejects.toBeInstanceOf(TicketAdapterError);
    await expect(adapter.getTicket('missing')).rejects.toMatchObject({
      name: 'TicketAdapterError',
      code: 'not_found'
    });
  });

  it('lists cloned agents and queues', async () => {
    const adapter = makeAdapter();
    const agents = await adapter.listAgents();
    expect(agents.map((agent) => agent.id)).toEqual(['a1', 'a2']);
    expect((await adapter.listQueues()).map((queue) => queue.id)).toEqual([
      'orders',
      'finance',
      'inventory'
    ]);

    const [firstAgent] = agents;
    if (firstAgent === undefined) throw new Error('Expected an agent.');
    firstAgent.name = 'Changed';
    expect((await adapter.listAgents())[0]?.name).toBe('Alice');
  });
});

describe('MockTicketAdapter.updateTicket', () => {
  it('merges a partial patch and bumps updatedAt from the clock', async () => {
    const adapter = makeAdapter(() => NOW);
    const before = await adapter.getTicket('t1');

    const updated = await adapter.updateTicket('t1', { status: 'resolved', tags: ['done'] });
    expect(updated.status).toBe('resolved');
    expect(updated.tags).toEqual(['done']);
    expect(updated.priority).toBe(before.priority);
    expect(updated.assigneeId).toBe(before.assigneeId);
    expect(updated.updatedAt).toBe(NOW);

    expect((await adapter.getTicket('t1')).status).toBe('resolved');
  });

  it('clears an assignee with an explicit null', async () => {
    const adapter = makeAdapter();
    const updated = await adapter.updateTicket('t1', { assigneeId: null });
    expect(updated.assigneeId).toBeNull();
  });

  it('rejects an empty patch with validation', async () => {
    const adapter = makeAdapter();
    await expect(adapter.updateTicket('t1', {})).rejects.toBeInstanceOf(TicketAdapterError);
    await expect(adapter.updateTicket('t1', {})).rejects.toMatchObject({ code: 'validation' });
  });

  it('rejects an unknown ticket with not_found', async () => {
    const adapter = makeAdapter();
    await expect(adapter.updateTicket('missing', { status: 'closed' })).rejects.toMatchObject({
      code: 'not_found'
    });
  });
});

describe('MockTicketAdapter messages', () => {
  it('appends a reply and bumps updatedAt', async () => {
    const adapter = makeAdapter(() => NOW);
    const before = await adapter.getTicket('t2');

    const message = await adapter.addReply({
      ticketId: 't2',
      body: 'On its way.',
      agentId: 'a2'
    });

    expect(message).toMatchObject({
      ticketId: 't2',
      authorId: 'a2',
      body: 'On its way.',
      internalNote: false,
      createdAt: NOW
    });

    const after = await adapter.getTicket('t2');
    expect(after.updatedAt).toBe(NOW);
    expect(after.messageIds).toEqual([...before.messageIds, message.id]);
  });

  it('marks a note as internal and appends it', async () => {
    const adapter = makeAdapter(() => NOW);
    const before = await adapter.getTicket('t1');

    const message = await adapter.addNote({
      ticketId: 't1',
      body: 'Check stock.',
      agentId: 'a1'
    });

    expect(message.internalNote).toBe(true);
    const after = await adapter.getTicket('t1');
    expect(after.updatedAt).toBe(NOW);
    expect(after.messageIds).toEqual([...before.messageIds, message.id]);
  });

  it('rejects an empty body for a reply and a note', async () => {
    const adapter = makeAdapter();
    await expect(
      adapter.addReply({ ticketId: 't1', body: '   ', agentId: 'a1' })
    ).rejects.toMatchObject({ code: 'validation' });
    await expect(
      adapter.addNote({ ticketId: 't1', body: '', agentId: 'a1' })
    ).rejects.toMatchObject({ code: 'validation' });
  });

  it('rejects a reply or note on an unknown ticket', async () => {
    const adapter = makeAdapter();
    await expect(
      adapter.addReply({ ticketId: 'missing', body: 'Body', agentId: 'a1' })
    ).rejects.toMatchObject({ code: 'validation' });
    await expect(
      adapter.addNote({ ticketId: 'missing', body: 'Body', agentId: 'a1' })
    ).rejects.toMatchObject({ code: 'validation' });
  });

  it('rejects every failed write with a typed TicketAdapterError', async () => {
    const adapter = makeAdapter();
    await expect(adapter.updateTicket('missing', { status: 'closed' })).rejects.toBeInstanceOf(
      TicketAdapterError
    );
    await expect(
      adapter.addReply({ ticketId: 't1', body: '', agentId: 'a1' })
    ).rejects.toBeInstanceOf(TicketAdapterError);
    await expect(
      adapter.addNote({ ticketId: 't1', body: '', agentId: 'a1' })
    ).rejects.toBeInstanceOf(TicketAdapterError);
  });
});

describe('MockTicketAdapter instances', () => {
  it('never shares state between instances', async () => {
    const shared = makeSeed();
    const first = new MockTicketAdapter(shared);
    const second = new MockTicketAdapter(shared);

    await first.updateTicket('t1', { status: 'closed' });
    const reply = await first.addReply({
      ticketId: 't1',
      body: 'Only in the first instance.',
      agentId: 'a1'
    });

    const fromSecond = await second.getTicket('t1');
    expect(fromSecond.status).toBe('open');
    expect(fromSecond.messageIds).not.toContain(reply.id);

    const seedTicket = shared.tickets?.[0];
    if (seedTicket === undefined) throw new Error('Expected a seed ticket.');
    seedTicket.status = 'resolved';

    expect((await second.getTicket('t1')).status).toBe('open');
    expect((await first.getTicket('t1')).status).toBe('closed');
  });

  it('is deterministic across two instances built from the same seed', async () => {
    const first = makeAdapter(() => NOW);
    const second = makeAdapter(() => NOW);

    expect(await first.listTickets()).toEqual(await second.listTickets());

    const firstReply = await first.addReply({
      ticketId: 't2',
      body: 'Same body.',
      agentId: 'a2'
    });
    const secondReply = await second.addReply({
      ticketId: 't2',
      body: 'Same body.',
      agentId: 'a2'
    });

    expect(firstReply).toEqual(secondReply);
    expect(await first.getTicket('t2')).toEqual(await second.getTicket('t2'));
  });

  it('derives list order and filters from mutated state', async () => {
    let minute = 0;
    const adapter = makeAdapter(() => `2026-12-07T12:0${minute++}:00.000Z`);

    expect(ids(await adapter.listTickets())).toEqual(['t2', 't1', 't4', 't3']);

    await adapter.updateTicket('t3', { status: 'open' });
    expect((await adapter.getTicket('t3')).status).toBe('open');
    expect(ids(await adapter.listTickets())).toEqual(['t3', 't2', 't1', 't4']);
    expect(ids(await adapter.listTickets({ status: ['open'] }))).toEqual(['t3', 't1']);

    const reply = await adapter.addReply({ ticketId: 't1', body: 'Ship it', agentId: 'a1' });
    const ticket = await adapter.getTicket('t1');
    expect(ticket.messageIds).toContain(reply.id);
    expect(ids(await adapter.listTickets())[0]).toBe('t1');
  });

  it('builds a deterministic default fixture set without a clock', async () => {
    const first = new MockTicketAdapter();
    const second = new MockTicketAdapter();

    const firstTickets = await first.listTickets();
    expect(firstTickets.length).toBeGreaterThan(0);
    expect(firstTickets).toEqual(await second.listTickets());
  });
});

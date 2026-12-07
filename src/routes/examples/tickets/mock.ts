import {
  TicketAdapterError,
  type Agent,
  type Queue,
  type Ticket,
  type TicketAdapter,
  type TicketMessage,
  type TicketPatch,
  type TicketQuery
} from './adapter';

interface MockTicketSeed {
  tickets?: Ticket[];
  messages?: TicketMessage[];
  agents?: Agent[];
  queues?: Queue[];
  now?: () => string;
}

const DEFAULT_NOW = '2026-12-07T12:00:00.000Z';

function defaultFixtures(): Required<Omit<MockTicketSeed, 'now'>> {
  return {
    tickets: [
      {
        id: 't1',
        subject: 'PO-2048 blueprint grid',
        requesterEmail: 'buyer@oxide.example',
        status: 'open',
        priority: 'normal',
        queueId: 'orders',
        assigneeId: 'a1',
        createdAt: '2026-12-04T09:42:00.000Z',
        updatedAt: '2026-12-04T09:42:00.000Z',
        messageIds: ['m1', 'm2'],
        tags: ['order', 'non-destructive']
      },
      {
        id: 't2',
        subject: 'PO-2047 drafting film',
        requesterEmail: 'emails@northwind.example',
        status: 'pending',
        priority: 'high',
        queueId: 'orders',
        assigneeId: null,
        createdAt: '2026-12-04T09:38:00.000Z',
        updatedAt: '2026-12-04T09:38:00.000Z',
        messageIds: ['m3'],
        tags: ['order', 'film']
      },
      {
        id: 't3',
        subject: 'PO-2046 oxide wash',
        requesterEmail: 'ops@whiteprint.example',
        status: 'resolved',
        priority: 'normal',
        queueId: 'orders',
        assigneeId: 'a2',
        createdAt: '2026-12-04T09:31:00.000Z',
        updatedAt: '2026-12-04T09:31:00.000Z',
        messageIds: ['m4'],
        tags: ['order', 'wash']
      },
      {
        id: 't4',
        subject: 'PO-2045 ledger tape',
        requesterEmail: 'accounts@ledger.example',
        status: 'closed',
        priority: 'urgent',
        queueId: 'finance',
        assigneeId: 'a1',
        createdAt: '2026-12-04T09:24:00.000Z',
        updatedAt: '2026-12-04T09:24:00.000Z',
        messageIds: [],
        tags: ['order', 'tape']
      }
    ],
    messages: [
      {
        id: 'm1',
        ticketId: 't1',
        authorId: 'a1',
        body: 'Stock is available.',
        internalNote: false,
        createdAt: '2026-12-04T09:45:00.000Z'
      },
      {
        id: 'm2',
        ticketId: 't1',
        authorId: 'requester',
        body: 'When can it ship?',
        internalNote: false,
        createdAt: '2026-12-04T09:47:00.000Z'
      },
      {
        id: 'm3',
        ticketId: 't2',
        authorId: 'a1',
        body: 'Four boxes noted.',
        internalNote: true,
        createdAt: '2026-12-04T09:40:00.000Z'
      },
      {
        id: 'm4',
        ticketId: 't3',
        authorId: 'a2',
        body: 'Wash shipped.',
        internalNote: false,
        createdAt: '2026-12-04T09:35:00.000Z'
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

function cloneTicket(ticket: Ticket): Ticket {
  return {
    ...ticket,
    messageIds: [...ticket.messageIds],
    tags: [...ticket.tags]
  };
}

function cloneMessage(message: TicketMessage): TicketMessage {
  return { ...message };
}

function cloneAgent(agent: Agent): Agent {
  return { ...agent };
}

function cloneQueue(queue: Queue): Queue {
  return { ...queue };
}

function isEmptyPatch(patch: TicketPatch): boolean {
  return (
    patch.status === undefined &&
    patch.priority === undefined &&
    patch.assigneeId === undefined &&
    patch.tags === undefined
  );
}

export class MockTicketAdapter implements TicketAdapter {
  private readonly tickets: Ticket[];
  private readonly messages: TicketMessage[];
  private readonly agents: Agent[];
  private readonly queues: Queue[];
  private readonly now: () => string;
  private nextMessageNumber: number;

  constructor(seed: MockTicketSeed = {}) {
    const fixtures = defaultFixtures();
    this.tickets = (seed.tickets ?? fixtures.tickets).map(cloneTicket);
    this.messages = (seed.messages ?? fixtures.messages).map(cloneMessage);
    this.agents = (seed.agents ?? fixtures.agents).map(cloneAgent);
    this.queues = (seed.queues ?? fixtures.queues).map(cloneQueue);
    this.now = seed.now ?? (() => DEFAULT_NOW);
    this.nextMessageNumber = this.messages.length + 1;
  }

  async listTickets(query: TicketQuery = {}): Promise<Ticket[]> {
    const matches = this.tickets.filter((ticket) => {
      if (query.queueId !== undefined && ticket.queueId !== query.queueId) return false;

      if (query.status !== undefined && !query.status.includes(ticket.status)) return false;

      if (query.priority !== undefined && !query.priority.includes(ticket.priority)) return false;

      if (query.assigneeId !== undefined) {
        if (query.assigneeId === null) {
          if (ticket.assigneeId !== null) return false;
        } else if (ticket.assigneeId !== query.assigneeId) {
          return false;
        }
      }

      const search = query.search?.trim().toLowerCase();
      if (search !== undefined && search.length > 0) {
        const haystack = `${ticket.subject} ${ticket.requesterEmail}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }

      if (query.from !== undefined && ticket.createdAt < query.from) return false;
      if (query.to !== undefined && ticket.createdAt > query.to) return false;

      return true;
    });

    return matches
      .sort((a, b) => {
        if (a.updatedAt < b.updatedAt) return 1;
        if (a.updatedAt > b.updatedAt) return -1;
        return 0;
      })
      .map(cloneTicket);
  }

  async getTicket(id: string): Promise<Ticket> {
    const ticket = this.findTicket(id);
    if (ticket === undefined) {
      throw new TicketAdapterError('not_found', `Ticket ${id} was not found.`);
    }
    return cloneTicket(ticket);
  }

  async updateTicket(id: string, patch: TicketPatch): Promise<Ticket> {
    const ticket = this.findTicket(id);
    if (ticket === undefined) {
      throw new TicketAdapterError('not_found', `Ticket ${id} was not found.`);
    }
    if (isEmptyPatch(patch)) {
      throw new TicketAdapterError('validation', 'A ticket patch needs at least one field.');
    }

    if (patch.status !== undefined) ticket.status = patch.status;
    if (patch.priority !== undefined) ticket.priority = patch.priority;
    if (patch.assigneeId !== undefined) ticket.assigneeId = patch.assigneeId;
    if (patch.tags !== undefined) ticket.tags = [...patch.tags];

    ticket.updatedAt = this.now();
    return cloneTicket(ticket);
  }

  async addReply(input: {
    ticketId: string;
    body: string;
    agentId: string;
  }): Promise<TicketMessage> {
    return this.addMessage(input, false);
  }

  async addNote(input: {
    ticketId: string;
    body: string;
    agentId: string;
  }): Promise<TicketMessage> {
    return this.addMessage(input, true);
  }

  async listAgents(): Promise<Agent[]> {
    return this.agents.map(cloneAgent);
  }

  async listQueues(): Promise<Queue[]> {
    return this.queues.map(cloneQueue);
  }

  private findTicket(id: string): Ticket | undefined {
    return this.tickets.find((ticket) => ticket.id === id);
  }

  private addMessage(
    input: { ticketId: string; body: string; agentId: string },
    internalNote: boolean
  ): TicketMessage {
    const ticket = this.findTicket(input.ticketId);
    if (ticket === undefined) {
      throw new TicketAdapterError('validation', `Ticket ${input.ticketId} was not found.`);
    }
    if (input.body.trim().length === 0) {
      throw new TicketAdapterError('validation', 'A message needs a body.');
    }

    const createdAt = this.now();
    const message: TicketMessage = {
      id: `m${this.nextMessageNumber}`,
      ticketId: ticket.id,
      authorId: input.agentId,
      body: input.body,
      internalNote,
      createdAt
    };

    this.nextMessageNumber += 1;
    this.messages.push(message);
    ticket.messageIds.push(message.id);
    ticket.updatedAt = createdAt;

    return cloneMessage(message);
  }
}

export type TicketStatus = 'open' | 'pending' | 'resolved' | 'closed';

export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface Ticket {
  id: string;
  subject: string;
  requesterEmail: string;
  status: TicketStatus;
  priority: TicketPriority;
  queueId: string;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
  messageIds: string[];
  tags: string[];
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  authorId: string;
  body: string;
  internalNote: boolean;
  createdAt: string;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
}

export interface Queue {
  id: string;
  name: string;
}

export interface TicketQuery {
  queueId?: string;
  status?: TicketStatus[];
  priority?: TicketPriority[];
  assigneeId?: string | null;
  search?: string;
  from?: string;
  to?: string;
}

export interface TicketPatch {
  status?: TicketStatus;
  priority?: TicketPriority;
  assigneeId?: string | null;
  tags?: string[];
}

export type TicketErrorCode = 'not_found' | 'validation' | 'conflict' | 'unavailable';

export class TicketAdapterError extends Error {
  readonly code: TicketErrorCode;

  constructor(code: TicketErrorCode, message: string) {
    super(message);
    this.name = 'TicketAdapterError';
    this.code = code;
  }
}

export interface TicketAdapter {
  listTickets(query?: TicketQuery): Promise<Ticket[]>;
  getTicket(id: string): Promise<Ticket>;
  updateTicket(id: string, patch: TicketPatch): Promise<Ticket>;
  addReply(input: { ticketId: string; body: string; agentId: string }): Promise<TicketMessage>;
  addNote(input: { ticketId: string; body: string; agentId: string }): Promise<TicketMessage>;
  listAgents(): Promise<Agent[]>;
  listQueues(): Promise<Queue[]>;
}

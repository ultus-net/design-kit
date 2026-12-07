import { MailboxAdapterError } from './adapter';
import type {
  Address,
  Folder,
  MailboxAdapter,
  Message,
  SendMessageInput,
  Thread,
  ThreadSummary
} from './adapter';

export interface MockThreadSeed {
  id: string;
  folderId: string;
  subject: string;
}

export interface MockMailboxSeed {
  folders: Folder[];
  threads: MockThreadSeed[];
  messages: Message[];
  now?: () => string;
}

const DEFAULT_NOW = '2026-01-01T00:00:00.000Z';
const SELF: Address = { name: 'You', email: 'you@example.com' };
const SNIPPET_LENGTH = 80;

type StoredThread = Omit<Thread, 'unread'>;

function isUnread(thread: StoredThread): boolean {
  return thread.messages.some((message) => !message.read);
}

function newestFirst(a: ThreadSummary, b: ThreadSummary): number {
  return b.sentAt.localeCompare(a.sentAt) || a.id.localeCompare(b.id);
}

function participants(thread: StoredThread): Address[] {
  const seen = new Map<string, Address>();

  for (const message of thread.messages) {
    for (const address of [message.from, ...message.to]) {
      if (!seen.has(address.email)) {
        seen.set(address.email, { name: address.name, email: address.email });
      }
    }
  }

  return [...seen.values()];
}

function searchable(thread: StoredThread): string {
  const fields = [thread.subject];

  for (const message of thread.messages) {
    fields.push(message.subject, message.body, message.from.name, message.from.email);
    for (const address of message.to) {
      fields.push(address.name, address.email);
    }
  }

  return fields.join('\n').toLowerCase();
}

export class MockMailboxAdapter implements MailboxAdapter {
  private readonly folders: Folder[];
  private readonly threads: StoredThread[];
  private readonly now: () => string;
  private sequence = 0;

  constructor(seed: MockMailboxSeed) {
    this.folders = structuredClone(seed.folders);
    this.threads = seed.threads.map((thread) => ({
      id: thread.id,
      folderId: thread.folderId,
      subject: thread.subject,
      messages: structuredClone(
        seed.messages.filter((message) => message.threadId === thread.id)
      )
    }));
    this.now = seed.now ?? (() => DEFAULT_NOW);
  }

  async listFolders(): Promise<Folder[]> {
    return this.folders.map((folder) => {
      const threads = this.threads.filter((thread) => thread.folderId === folder.id);

      return {
        id: folder.id,
        name: folder.name,
        role: folder.role,
        unreadCount: threads.filter(isUnread).length,
        totalCount: threads.length
      };
    });
  }

  async listThreads(folderId: string): Promise<ThreadSummary[]> {
    return this.summaries(this.threads.filter((thread) => thread.folderId === folderId));
  }

  async getThread(threadId: string): Promise<Thread> {
    const thread = this.threads.find((candidate) => candidate.id === threadId);

    if (!thread) {
      throw new MailboxAdapterError('not_found', `Unknown thread: ${threadId}`);
    }

    return {
      id: thread.id,
      folderId: thread.folderId,
      subject: thread.subject,
      messages: structuredClone(thread.messages),
      unread: isUnread(thread)
    };
  }

  async sendMessage(input: SendMessageInput): Promise<Message> {
    this.validate(input);

    const sent = this.folders.find((folder) => folder.role === 'sent');

    if (!sent) {
      throw new MailboxAdapterError('not_found', 'The mailbox has no sent folder');
    }

    const thread: StoredThread = {
      id: this.nextId('thread'),
      folderId: sent.id,
      subject: input.subject,
      messages: []
    };

    const message: Message = {
      id: this.nextId('message'),
      threadId: thread.id,
      folderId: sent.id,
      from: { ...SELF },
      to: structuredClone(input.to),
      subject: input.subject,
      body: input.body,
      sentAt: this.now(),
      read: true
    };

    thread.messages.push(message);
    this.threads.push(thread);

    return structuredClone(message);
  }

  async moveThread(threadId: string, folderId: string): Promise<ThreadSummary> {
    const thread = this.threads.find((candidate) => candidate.id === threadId);

    if (!thread) {
      throw new MailboxAdapterError('not_found', `Unknown thread: ${threadId}`);
    }

    if (!this.folders.some((folder) => folder.id === folderId)) {
      throw new MailboxAdapterError('not_found', `Unknown folder: ${folderId}`);
    }

    thread.folderId = folderId;
    for (const message of thread.messages) {
      message.folderId = folderId;
    }

    return this.summarise(thread);
  }

  async markRead(threadIds: string[]): Promise<void> {
    for (const threadId of threadIds) {
      const thread = this.threads.find((candidate) => candidate.id === threadId);

      if (!thread) continue;

      for (const message of thread.messages) {
        message.read = true;
      }
    }
  }

  async search(query: string, folderId?: string): Promise<ThreadSummary[]> {
    const needle = query.trim().toLowerCase();

    if (!needle) return [];

    return this.summaries(
      this.threads.filter(
        (thread) =>
          (folderId === undefined || thread.folderId === folderId) &&
          searchable(thread).includes(needle)
      )
    );
  }

  private summaries(threads: StoredThread[]): ThreadSummary[] {
    return threads.map((thread) => this.summarise(thread)).sort(newestFirst);
  }

  private summarise(thread: StoredThread): ThreadSummary {
    const messages = [...thread.messages].sort((a, b) => b.sentAt.localeCompare(a.sentAt));
    const latest = messages[0];

    return {
      id: thread.id,
      folderId: thread.folderId,
      subject: thread.subject,
      participants: participants(thread),
      snippet: latest ? latest.body.slice(0, SNIPPET_LENGTH) : '',
      sentAt: latest ? latest.sentAt : '',
      unread: isUnread(thread)
    };
  }

  private validate(input: SendMessageInput): void {
    if (!Array.isArray(input.to) || input.to.length === 0) {
      throw new MailboxAdapterError('validation', 'A message needs at least one recipient');
    }

    if (input.subject.trim().length === 0) {
      throw new MailboxAdapterError('validation', 'A message needs a subject');
    }

    if (input.body.trim().length === 0) {
      throw new MailboxAdapterError('validation', 'A message needs a body');
    }
  }

  private nextId(prefix: string): string {
    const taken = new Set<string>();

    for (const thread of this.threads) {
      taken.add(thread.id);
      for (const message of thread.messages) {
        taken.add(message.id);
      }
    }

    let id = `${prefix}-${++this.sequence}`;

    while (taken.has(id)) {
      id = `${prefix}-${++this.sequence}`;
    }

    return id;
  }
}

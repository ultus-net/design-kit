import { describe, expect, it } from 'vitest';
import { MailboxAdapterError } from './adapter';
import type { Address, Message, SendMessageInput } from './adapter';
import { MockMailboxAdapter } from './mock';
import type { MockMailboxSeed } from './mock';

const NOW = '2026-02-01T12:00:00.000Z';

function address(name: string, email: string): Address {
  return { name, email };
}

function message(
  id: string,
  threadId: string,
  folderId: string,
  from: Address,
  to: Address[],
  subject: string,
  body: string,
  sentAt: string,
  read: boolean
): Message {
  return { id, threadId, folderId, from, to, subject, body, sentAt, read };
}

function seed(overrides: Partial<MockMailboxSeed> = {}): MockMailboxSeed {
  return {
    folders: [
      { id: 'inbox', name: 'Inbox', role: 'inbox', unreadCount: 0, totalCount: 0 },
      { id: 'sent', name: 'Sent', role: 'sent', unreadCount: 0, totalCount: 0 },
      { id: 'archive', name: 'Archive', role: 'archive', unreadCount: 0, totalCount: 0 }
    ],
    threads: [
      { id: 'thread-1', folderId: 'inbox', subject: 'Quarterly plan' },
      { id: 'thread-2', folderId: 'inbox', subject: 'Design review' },
      { id: 'thread-3', folderId: 'archive', subject: 'Old invoice' }
    ],
    messages: [
      message(
        'msg-1',
        'thread-1',
        'inbox',
        address('Alice', 'alice@ultus.net'),
        [address('Bob', 'bob@ultus.net')],
        'Quarterly plan',
        'Draft budget for review.',
        '2026-01-01T09:00:00.000Z',
        false
      ),
      message(
        'msg-2',
        'thread-1',
        'inbox',
        address('Bob', 'bob@ultus.net'),
        [address('Alice', 'alice@ultus.net')],
        'Re: Quarterly plan',
        'Approved the budget.',
        '2026-01-02T09:00:00.000Z',
        false
      ),
      message(
        'msg-3',
        'thread-2',
        'inbox',
        address('Carol', 'carol@ultus.net'),
        [address('Alice', 'alice@ultus.net')],
        'Design review',
        'Contrast looks solid.',
        '2026-01-03T09:00:00.000Z',
        true
      ),
      message(
        'msg-4',
        'thread-3',
        'archive',
        address('Dave', 'dave@example.com'),
        [address('Alice', 'alice@ultus.net')],
        'Old invoice',
        'Payment settled.',
        '2025-12-01T09:00:00.000Z',
        true
      )
    ],
    now: () => NOW,
    ...overrides
  };
}

async function rejection(promise: Promise<unknown>): Promise<MailboxAdapterError> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason
  );

  if (!(error instanceof MailboxAdapterError)) {
    throw new Error(`Expected a MailboxAdapterError, received: ${String(error)}`);
  }

  return error;
}

describe('MockMailboxAdapter', () => {
  it('derives folder counts from the current state', async () => {
    const adapter = new MockMailboxAdapter(seed());

    expect(await adapter.listFolders()).toEqual([
      { id: 'inbox', name: 'Inbox', role: 'inbox', unreadCount: 1, totalCount: 2 },
      { id: 'sent', name: 'Sent', role: 'sent', unreadCount: 0, totalCount: 0 },
      { id: 'archive', name: 'Archive', role: 'archive', unreadCount: 0, totalCount: 1 }
    ]);
  });

  it('lists one folder newest first with derived summaries', async () => {
    const adapter = new MockMailboxAdapter(seed());
    const summaries = await adapter.listThreads('inbox');

    expect(summaries.map((summary) => summary.id)).toEqual(['thread-2', 'thread-1']);
    expect(summaries[1]).toEqual({
      id: 'thread-1',
      folderId: 'inbox',
      subject: 'Quarterly plan',
      participants: [
        { name: 'Alice', email: 'alice@ultus.net' },
        { name: 'Bob', email: 'bob@ultus.net' }
      ],
      snippet: 'Approved the budget.',
      sentAt: '2026-01-02T09:00:00.000Z',
      unread: true
    });
    expect(await adapter.listThreads('missing')).toEqual([]);
  });

  it('returns a deep copy of a thread and rejects an unknown id', async () => {
    const adapter = new MockMailboxAdapter(seed());
    const thread = await adapter.getThread('thread-1');

    expect(thread.id).toBe('thread-1');
    expect(thread.folderId).toBe('inbox');
    expect(thread.subject).toBe('Quarterly plan');
    expect(thread.unread).toBe(true);
    expect(thread.messages.map((entry) => entry.id)).toEqual(['msg-1', 'msg-2']);

    thread.messages[0].read = true;
    thread.messages[0].to[0].email = 'mutated@example.com';

    const again = await adapter.getThread('thread-1');
    expect(again.messages[0].read).toBe(false);
    expect(again.messages[0].to[0].email).toBe('bob@ultus.net');

    const error = await rejection(adapter.getThread('thread-404'));
    expect(error.code).toBe('not_found');
    expect(error.name).toBe('MailboxAdapterError');
  });

  it('appends a sent message to a new thread in the sent folder', async () => {
    const adapter = new MockMailboxAdapter(seed());
    const sent = await adapter.sendMessage({
      to: [address('Eve', 'eve@ultus.net')],
      subject: 'Kickoff',
      body: 'Starting the project today.'
    });

    expect(sent).toMatchObject({
      folderId: 'sent',
      subject: 'Kickoff',
      body: 'Starting the project today.',
      sentAt: NOW,
      read: true,
      from: { name: 'You', email: 'you@example.com' }
    });
    expect(sent.threadId).toBeTruthy();

    const summaries = await adapter.listThreads('sent');
    expect(summaries).toHaveLength(1);
    expect(summaries[0]).toMatchObject({
      id: sent.threadId,
      folderId: 'sent',
      subject: 'Kickoff',
      snippet: 'Starting the project today.',
      sentAt: NOW,
      unread: false
    });
    expect(summaries[0].participants).toEqual([
      { name: 'You', email: 'you@example.com' },
      { name: 'Eve', email: 'eve@ultus.net' }
    ]);

    const thread = await adapter.getThread(sent.threadId);
    expect(thread.messages).toEqual([sent]);

    const folders = await adapter.listFolders();
    expect(folders.find((folder) => folder.id === 'sent')).toMatchObject({
      unreadCount: 0,
      totalCount: 1
    });
  });

  it('rejects invalid messages with a validation error', async () => {
    const adapter = new MockMailboxAdapter(seed());
    const cases: SendMessageInput[] = [
      { to: [], subject: 'Subject', body: 'Body' },
      { to: [address('Eve', 'eve@ultus.net')], subject: '   ', body: 'Body' },
      { to: [address('Eve', 'eve@ultus.net')], subject: 'Subject', body: '' }
    ];

    for (const input of cases) {
      const error = await rejection(adapter.sendMessage(input));
      expect(error.code).toBe('validation');
    }
  });

  it('moves a thread and keeps counts and message folders in step', async () => {
    const adapter = new MockMailboxAdapter(seed());
    const summary = await adapter.moveThread('thread-1', 'archive');

    expect(summary).toMatchObject({ id: 'thread-1', folderId: 'archive', unread: true });

    const thread = await adapter.getThread('thread-1');
    expect(thread.folderId).toBe('archive');
    expect(thread.messages.every((entry) => entry.folderId === 'archive')).toBe(true);

    const folders = await adapter.listFolders();
    expect(folders.find((folder) => folder.id === 'inbox')).toMatchObject({
      unreadCount: 0,
      totalCount: 1
    });
    expect(folders.find((folder) => folder.id === 'archive')).toMatchObject({
      unreadCount: 1,
      totalCount: 2
    });
    expect(await adapter.listThreads('inbox')).toHaveLength(1);
  });

  it('rejects a move for an unknown thread or folder', async () => {
    const adapter = new MockMailboxAdapter(seed());

    const unknownThread = await rejection(adapter.moveThread('thread-404', 'archive'));
    expect(unknownThread.code).toBe('not_found');

    const unknownFolder = await rejection(adapter.moveThread('thread-1', 'folder-404'));
    expect(unknownFolder.code).toBe('not_found');
  });

  it('marks the given threads read and ignores unknown ids', async () => {
    const adapter = new MockMailboxAdapter(seed());
    await adapter.markRead(['thread-1', 'thread-404']);

    const thread = await adapter.getThread('thread-1');
    expect(thread.unread).toBe(false);
    expect(thread.messages.every((entry) => entry.read)).toBe(true);

    const summaries = await adapter.listThreads('inbox');
    expect(summaries.find((summary) => summary.id === 'thread-1')?.unread).toBe(false);

    const folders = await adapter.listFolders();
    expect(folders.find((folder) => folder.id === 'inbox')).toMatchObject({
      unreadCount: 0,
      totalCount: 2
    });
  });

  it('searches subject, body and participants case-insensitively', async () => {
    const adapter = new MockMailboxAdapter(seed());
    const ids = async (query: string, folderId?: string) =>
      (await adapter.search(query, folderId)).map((summary) => summary.id);

    expect(await ids('QUARTERLY')).toEqual(['thread-1']);
    expect(await ids('approved the budget')).toEqual(['thread-1']);
    expect(await ids('carol')).toEqual(['thread-2']);
    expect(await ids('DAVE@EXAMPLE.COM')).toEqual(['thread-3']);
    expect(await ids('plan', 'archive')).toEqual([]);
    expect(await ids('plan', 'inbox')).toEqual(['thread-1']);
    expect(await ids('  ')).toEqual([]);
    expect(await ids('')).toEqual([]);
  });

  it('gives every instance its own deep clone of the seed', async () => {
    const first = new MockMailboxAdapter(seed());
    const second = new MockMailboxAdapter(seed());

    await first.markRead(['thread-1']);
    await first.moveThread('thread-2', 'archive');
    await first.sendMessage({
      to: [address('Eve', 'eve@ultus.net')],
      subject: 'Only in the first',
      body: 'Private.'
    });

    expect((await second.getThread('thread-1')).unread).toBe(true);
    expect((await second.getThread('thread-2')).folderId).toBe('inbox');
    expect(await second.listThreads('sent')).toEqual([]);

    const folders = await second.listFolders();
    expect(folders.find((folder) => folder.id === 'inbox')).toMatchObject({
      unreadCount: 1,
      totalCount: 2
    });
  });

  it('does not share fixtures with the seed it was built from', async () => {
    const fixtures = seed();
    const adapter = new MockMailboxAdapter(fixtures);

    fixtures.folders.push({
      id: 'trash',
      name: 'Trash',
      role: 'trash',
      unreadCount: 0,
      totalCount: 0
    });
    fixtures.messages[0].body = 'mutated';
    fixtures.threads[0].subject = 'mutated';

    const folders = await adapter.listFolders();
    expect(folders.map((folder) => folder.id)).toEqual(['inbox', 'sent', 'archive']);

    const thread = await adapter.getThread('thread-1');
    expect(thread.subject).toBe('Quarterly plan');
    expect(thread.messages[0].body).toBe('Draft budget for review.');
  });

  it('is deterministic across two instances built from the same seed', async () => {
    const input: SendMessageInput = {
      to: [address('Eve', 'eve@ultus.net')],
      subject: 'Kickoff',
      body: 'Same input.'
    };

    const first = new MockMailboxAdapter(seed());
    const second = new MockMailboxAdapter(seed());

    expect(await first.listFolders()).toEqual(await second.listFolders());
    expect(await first.listThreads('inbox')).toEqual(await second.listThreads('inbox'));
    expect(await first.getThread('thread-1')).toEqual(await second.getThread('thread-1'));
    expect(await first.search('plan')).toEqual(await second.search('plan'));
    expect(await first.sendMessage(input)).toEqual(await second.sendMessage(input));
    expect(await first.listFolders()).toEqual(await second.listFolders());
    expect(await first.listThreads('sent')).toEqual(await second.listThreads('sent'));
  });
});

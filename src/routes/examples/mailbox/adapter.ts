export interface Address {
  name: string;
  email: string;
}

export type FolderRole = 'inbox' | 'sent' | 'drafts' | 'trash' | 'archive' | 'custom';

export interface Folder {
  id: string;
  name: string;
  role: FolderRole;
  unreadCount: number;
  totalCount: number;
}

export interface Message {
  id: string;
  threadId: string;
  folderId: string;
  from: Address;
  to: Address[];
  subject: string;
  body: string;
  sentAt: string;
  read: boolean;
}

export interface ThreadSummary {
  id: string;
  folderId: string;
  subject: string;
  participants: Address[];
  snippet: string;
  sentAt: string;
  unread: boolean;
}

export interface Thread {
  id: string;
  folderId: string;
  subject: string;
  messages: Message[];
  unread: boolean;
}

export interface SendMessageInput {
  to: Address[];
  subject: string;
  body: string;
}

export type MailboxErrorCode = 'not_found' | 'validation' | 'conflict' | 'unavailable';

export class MailboxAdapterError extends Error {
  readonly code: MailboxErrorCode;
  name = 'MailboxAdapterError';

  constructor(code: MailboxErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

export interface MailboxAdapter {
  listFolders(): Promise<Folder[]>;
  listThreads(folderId: string): Promise<ThreadSummary[]>;
  getThread(threadId: string): Promise<Thread>;
  sendMessage(input: SendMessageInput): Promise<Message>;
  moveThread(threadId: string, folderId: string): Promise<ThreadSummary>;
  markRead(threadIds: string[]): Promise<void>;
  search(query: string, folderId?: string): Promise<ThreadSummary[]>;
}

<script lang="ts">
  import SplitPane from '$lib/components/SplitPane.svelte';

  const folders = ['Inbox', 'Drafts', 'Sent', 'Archive'];

  const messages = [
    {
      id: 'm1',
      from: 'Operations',
      subject: 'Cut-off moved to 14:00',
      preview: 'Orders after the cut-off ship the next business day.',
      body: 'From Monday the carrier cut-off moves to 14:00. The import window keeps the same slot, and held orders still need a human check before dispatch.'
    },
    {
      id: 'm2',
      from: 'Finance',
      subject: 'March reconciliation',
      preview: 'The ledger matches the carrier invoices.',
      body: 'All 248 lines reconcile against the carrier invoices. The two open credits are on next week\'s statement.'
    },
    {
      id: 'm3',
      from: 'Support',
      subject: 'Address check backlog',
      preview: 'Three orders need a second look.',
      body: 'Three orders from the overnight batch failed the address check. Each one is in the held queue with the original payload attached.'
    }
  ];

  let selected = $state(messages[0].id);
  let showDetail = $state(false);

  const current = $derived(messages.find((message) => message.id === selected) ?? messages[0]);

  function open(id: string) {
    selected = id;
    showDetail = true;
  }
</script>

{#snippet sidebar()}
  <p class="pane-title">Folders</p>
  <ul class="folders">
    {#each folders as folder (folder)}
      <li class:current={folder === 'Inbox'}>{folder}</li>
    {/each}
  </ul>
{/snippet}

{#snippet list()}
  <p class="pane-title">Inbox</p>
  <ul class="messages">
    {#each messages as message (message.id)}
      <li>
        <button
          type="button"
          class="message"
          aria-current={message.id === selected ? 'true' : undefined}
          onclick={() => open(message.id)}
        >
          <span class="message__from">{message.from}</span>
          <span class="message__subject">{message.subject}</span>
          <span class="message__preview">{message.preview}</span>
        </button>
      </li>
    {/each}
  </ul>
{/snippet}

{#snippet detail()}
  <article class="reader">
    <p class="reader__from">{current.from}</p>
    <h3 class="reader__subject">{current.subject}</h3>
    <p>{current.body}</p>
  </article>
{/snippet}

<div class="frame">
  <SplitPane
    sidebarLabel="Mail folders"
    listLabel="Message list"
    detailLabel="Message detail"
    {sidebar}
    {list}
    {detail}
    bind:showDetail
    onback={() => (showDetail = false)}
  />
</div>

<p class="note">
  Above 767px the three panes scroll independently. Below it the list is the first region, a row
  opens the detail, focus moves into it, and Back to list returns to the list.
</p>

<style>
  .frame {
    block-size: 26rem;
    min-inline-size: 0;
  }

  .pane-title {
    margin: 0 0 var(--fw-space-3);
    font-family: var(--fw-font-display);
    font-size: var(--fw-font-size-display-4);
    line-height: var(--fw-line-height-display-4);
  }

  .folders,
  .messages {
    display: grid;
    gap: var(--fw-space-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .folders li {
    padding: var(--fw-space-2) var(--fw-space-3);
    border-radius: var(--fw-radius-sm);
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .folders .current {
    background: var(--fw-sunken);
    color: var(--fw-text);
  }

  .message {
    display: grid;
    gap: var(--fw-space-1);
    inline-size: 100%;
    min-inline-size: 0;
    padding: var(--fw-space-3);
    border: 1px solid transparent;
    border-radius: var(--fw-radius-sm);
    background: transparent;
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    text-align: start;
    cursor: pointer;
  }

  .message:hover {
    border-color: var(--fw-border);
  }

  .message[aria-current='true'] {
    background: var(--fw-sunken);
    border-color: var(--fw-border-strong);
  }

  .message__from,
  .message__subject,
  .message__preview {
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  .message__from {
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .message__subject {
    font-weight: var(--fw-weight-medium);
  }

  .message__preview {
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .reader {
    display: grid;
    gap: var(--fw-space-3);
    overflow-wrap: anywhere;
  }

  .reader__from {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .reader__subject {
    margin: 0;
    font-family: var(--fw-font-display);
    font-size: var(--fw-font-size-display-4);
    font-weight: var(--fw-weight-regular);
    line-height: var(--fw-line-height-display-4);
  }

  .reader p {
    margin: 0;
  }

  .note {
    max-width: 70ch;
    margin-block-start: var(--fw-space-3);
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }
</style>

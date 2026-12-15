// A small, framework-free Markdown subset. It parses to a flat block token list
// and renders only the allowlisted elements, so user input can never become
// markup outside that list.

export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: InlineToken[] }
  | { type: 'em'; children: InlineToken[] }
  | { type: 'code'; value: string }
  | { type: 'link'; href: string; children: InlineToken[] }
  | { type: 'br' };

export type BlockToken =
  | { type: 'paragraph'; children: InlineToken[] }
  | { type: 'blockquote'; children: InlineToken[] }
  | { type: 'ul'; items: InlineToken[][] }
  | { type: 'ol'; items: InlineToken[][] }
  | { type: 'pre'; value: string };

const SAFE_HREF = /^(?:https?:\/\/\S+|mailto:\S+)$/i;

export function isSafeHref(href: string): boolean {
  return SAFE_HREF.test(href);
}

const BLOCK_START = /^(?:```|>\s?|\s*[-*+]\s+|\s*\d+\.\s+)/;

function isBlockStart(line: string): boolean {
  return BLOCK_START.test(line);
}

function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let buffer = '';
  let index = 0;

  const flush = () => {
    if (buffer !== '') {
      tokens.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  while (index < text.length) {
    const character = text[index];

    if (character === '`') {
      const close = text.indexOf('`', index + 1);
      if (close !== -1) {
        flush();
        tokens.push({ type: 'code', value: text.slice(index + 1, close) });
        index = close + 1;
        continue;
      }
    }

    const pair = text.slice(index, index + 2);
    if (pair === '**' || pair === '__') {
      const close = text.indexOf(pair, index + 2);
      if (close !== -1) {
        flush();
        tokens.push({ type: 'strong', children: parseInline(text.slice(index + 2, close)) });
        index = close + 2;
        continue;
      }
    }

    if (character === '[') {
      const closeLabel = text.indexOf(']', index + 1);
      if (closeLabel !== -1 && text[closeLabel + 1] === '(') {
        const closeHref = text.indexOf(')', closeLabel + 2);
        if (closeHref !== -1) {
          const href = text.slice(closeLabel + 2, closeHref).trim();
          const children = parseInline(text.slice(index + 1, closeLabel));
          flush();
          if (isSafeHref(href)) {
            tokens.push({ type: 'link', href, children });
          } else {
            tokens.push(...children);
          }
          index = closeHref + 1;
          continue;
        }
      }
    }

    if (character === '*' || character === '_') {
      const close = text.indexOf(character, index + 1);
      if (close !== -1 && close > index + 1) {
        flush();
        tokens.push({ type: 'em', children: parseInline(text.slice(index + 1, close)) });
        index = close + 1;
        continue;
      }
    }

    if (character === '\n') {
      flush();
      tokens.push({ type: 'br' });
      index += 1;
      continue;
    }

    buffer += character;
    index += 1;
  }

  flush();
  return tokens;
}

function paragraphText(lines: string[]): string {
  return lines.reduce((text, line, index) => {
    const content = line.replace(/[ \t]+$/, '');
    if (index === 0) return content;
    const hardBreak = / {2,}$/.test(lines[index - 1] ?? '');
    return text + (hardBreak ? '\n' : ' ') + content;
  }, '');
}

export function parseMarkdown(source: string): BlockToken[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const tokens: BlockToken[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? '';

    if (line.trim() === '') {
      index += 1;
      continue;
    }

    if (/^```/.test(line)) {
      const body: string[] = [];
      index += 1;
      while (index < lines.length && !/^```/.test(lines[index] ?? '')) {
        body.push(lines[index] ?? '');
        index += 1;
      }
      if (index < lines.length) index += 1;
      tokens.push({ type: 'pre', value: body.join('\n') });
      continue;
    }

    if (/^>\s?/.test(line)) {
      const body: string[] = [];
      while (index < lines.length && /^>\s?/.test(lines[index] ?? '')) {
        body.push((lines[index] ?? '').replace(/^>\s?/, ''));
        index += 1;
      }
      tokens.push({ type: 'blockquote', children: parseInline(body.join(' ')) });
      continue;
    }

    const unordered = /^\s*[-*+]\s+(.*)$/.exec(line);
    const ordered = /^\s*\d+\.\s+(.*)$/.exec(line);
    if (unordered || ordered) {
      const orderedList = Boolean(ordered);
      const items: InlineToken[][] = [];
      while (index < lines.length) {
        const current = lines[index] ?? '';
        const match = orderedList
          ? /^\s*\d+\.\s+(.*)$/.exec(current)
          : /^\s*[-*+]\s+(.*)$/.exec(current);
        if (!match) break;
        items.push(parseInline(match[1] ?? ''));
        index += 1;
      }
      tokens.push({ type: orderedList ? 'ol' : 'ul', items });
      continue;
    }

    const body: string[] = [];
    while (
      index < lines.length &&
      (lines[index] ?? '').trim() !== '' &&
      !isBlockStart(lines[index] ?? '')
    ) {
      body.push(lines[index] ?? '');
      index += 1;
    }
    tokens.push({ type: 'paragraph', children: parseInline(paragraphText(body)) });
  }

  return tokens;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInline(tokens: InlineToken[]): string {
  return tokens
    .map((token) => {
      switch (token.type) {
        case 'text':
          return escapeHtml(token.value);
        case 'strong':
          return `<strong>${renderInline(token.children)}</strong>`;
        case 'em':
          return `<em>${renderInline(token.children)}</em>`;
        case 'code':
          return `<code>${escapeHtml(token.value)}</code>`;
        case 'link':
          return `<a href="${escapeHtml(token.href)}" rel="noopener noreferrer">${renderInline(token.children)}</a>`;
        case 'br':
          return '<br>';
      }
    })
    .join('');
}

export function renderMarkdown(source: string): string {
  return parseMarkdown(source)
    .map((token) => {
      switch (token.type) {
        case 'paragraph':
          return `<p>${renderInline(token.children)}</p>`;
        case 'blockquote':
          return `<blockquote>${renderInline(token.children)}</blockquote>`;
        case 'ul':
          return `<ul>${token.items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ul>`;
        case 'ol':
          return `<ol>${token.items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ol>`;
        case 'pre':
          return `<pre><code>${escapeHtml(token.value)}</code></pre>`;
      }
    })
    .join('');
}

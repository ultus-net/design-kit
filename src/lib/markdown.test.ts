import { describe, expect, it } from 'vitest';
import { isSafeHref, parseMarkdown, renderMarkdown } from './markdown';

describe('markdown', () => {
  it('parses to a flat block token list', () => {
    expect(parseMarkdown('**bold**')).toEqual([
      {
        type: 'paragraph',
        children: [{ type: 'strong', children: [{ type: 'text', value: 'bold' }] }]
      }
    ]);
  });

  it('escapes every raw HTML text node instead of rendering markup', () => {
    expect(renderMarkdown('<script>alert(1)</script>')).toBe(
      '<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>'
    );

    const image = renderMarkdown('<img src=x onerror="alert(1)">');
    expect(image).toContain('&lt;img');
    expect(image).toContain('&quot;alert(1)&quot;');
    expect(image).not.toContain('<img');
  });

  it('renders strong and em, including nested emphasis', () => {
    expect(renderMarkdown('**bold** and _italic_')).toBe(
      '<p><strong>bold</strong> and <em>italic</em></p>'
    );
    expect(renderMarkdown('**bold _italic_**')).toBe(
      '<p><strong>bold <em>italic</em></strong></p>'
    );
  });

  it('renders a link with a validated scheme and an escaped attribute', () => {
    expect(renderMarkdown('[docs](https://example.com/a?q="one")')).toBe(
      '<p><a href="https://example.com/a?q=&quot;one&quot;" rel="noopener noreferrer">docs</a></p>'
    );
    expect(renderMarkdown('[mail](mailto:team@example.com)')).toBe(
      '<p><a href="mailto:team@example.com" rel="noopener noreferrer">mail</a></p>'
    );
  });

  it('rejects an unsafe or relative href and keeps only the label text', () => {
    expect(renderMarkdown('[x](javascript:alert)')).toBe('<p>x</p>');
    expect(renderMarkdown('[x](/relative)')).toBe('<p>x</p>');
    expect(isSafeHref('https://example.com')).toBe(true);
    expect(isSafeHref('http://example.com')).toBe(true);
    expect(isSafeHref('mailto:team@example.com')).toBe(true);
    expect(isSafeHref('javascript:alert')).toBe(false);
  });

  it('renders unordered and ordered lists', () => {
    expect(renderMarkdown('- one\n- two')).toBe('<ul><li>one</li><li>two</li></ul>');
    expect(renderMarkdown('1. one\n2. two')).toBe('<ol><li>one</li><li>two</li></ol>');
  });

  it('renders a blockquote with inline members', () => {
    expect(renderMarkdown('> quoted **text**')).toBe(
      '<blockquote>quoted <strong>text</strong></blockquote>'
    );
  });

  it('renders inline code and each fenced block line escaped', () => {
    expect(renderMarkdown('`a < b`')).toBe('<p><code>a &lt; b</code></p>');
    expect(renderMarkdown('```\nconst x = 1 < 2;\n```')).toBe(
      '<pre><code>const x = 1 &lt; 2;</code></pre>'
    );
  });

  it('renders a hard break only for a two-space line ending', () => {
    expect(renderMarkdown('line one  \nline two')).toBe('<p>line one<br>line two</p>');
    expect(renderMarkdown('line one\nline two')).toBe('<p>line one line two</p>');
  });

  it('rejects an image and a table', () => {
    const image = renderMarkdown('![alt](https://example.com/a.png)');
    expect(image).not.toContain('<img');

    const table = renderMarkdown('| a | b |\n| - | - |');
    expect(table).not.toContain('<table');
  });

  it('cannot break out of the href attribute with quotes or angle brackets', () => {
    const html = renderMarkdown('[x](https://a.example/"><script>alert(1)</script>)');

    expect(html).not.toContain('<script');
    expect(html).not.toContain('onmouseover');
    expect(html).toContain('&quot;&gt;&lt;script&gt;');
    expect(html.match(/href="[^"]*"/)?.[0]).not.toContain('<');
  });

  it('escapes markup inside link text and keeps nested emphasis', () => {
    const html = renderMarkdown('[<img src=x onerror=alert(1)>](https://example.com)');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');

    expect(renderMarkdown('[**bold**](https://example.com)')).toBe(
      '<p><a href="https://example.com" rel="noopener noreferrer"><strong>bold</strong></a></p>'
    );
  });

  it('rejects a data url and leaves an unclosed construct as literal text', () => {
    expect(renderMarkdown('[x](data:text/html;base64,PHNjcmlwdD4=)')).toBe('<p>x</p>');
    expect(renderMarkdown('**bold')).toBe('<p>**bold</p>');
    expect(renderMarkdown('[label](https://example.com')).toBe(
      '<p>[label](https://example.com</p>'
    );
  });
});

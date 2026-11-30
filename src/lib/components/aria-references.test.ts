import { fireEvent, render } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import Combobox from './Combobox.svelte';
import CommandPalette from './CommandPalette.svelte';
import Tabs from './Tabs.svelte';

const ID_REF_ATTRIBUTES = [
  'aria-controls',
  'aria-activedescendant',
  'aria-labelledby',
  'aria-describedby'
];
const ID_REF_SELECTOR = ID_REF_ATTRIBUTES.map((name) => `[${name}]`).join(',');

// An IDREF is only valid while its target is in the same rendered tree, so the
// gate resolves every token and checks containment rather than trusting that the
// attribute is set.
function danglingIdRefs(root: Element): string[] {
  const dangling: string[] = [];

  for (const element of Array.from(root.querySelectorAll(ID_REF_SELECTOR))) {
    for (const name of ID_REF_ATTRIBUTES) {
      const value = element.getAttribute(name);
      if (!value) continue;

      for (const id of value.split(/\s+/).filter(Boolean)) {
        const target = document.getElementById(id);
        if (!target || !root.contains(target)) {
          dangling.push(`${element.tagName.toLowerCase()} ${name}="${id}"`);
        }
      }
    }
  }

  return dangling;
}

function comboboxInput(container: Element): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('input[role="combobox"]');
  if (!input) throw new Error('the component did not render a combobox input');

  return input;
}

const options = [
  { value: 'lisbon', label: 'Lisbon' },
  { value: 'london', label: 'London' }
];

const items = [
  { value: 'alerts', label: 'Alerts', group: 'Components' },
  { value: 'reports', label: 'Reports', group: 'Pages' }
];

const panel = createRawSnippet<[{ id: string }]>((getId) => ({
  render: () => `<p>Panel ${getId().id}</p>`
}));

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'rows', label: 'Rows' }
];

describe('ARIA reference integrity', () => {
  it('resolves every Combobox reference while closed, open and empty', async () => {
    const { container } = render(Combobox, {
      props: { label: 'City', options, hint: 'Pick a city' }
    });
    const input = comboboxInput(container);

    expect(container.querySelector('[role="listbox"]')).toBeNull();
    expect(danglingIdRefs(container)).toEqual([]);

    await fireEvent.input(input, { target: { value: 'L' } });
    await tick();

    expect(container.querySelector('[role="listbox"]')).toBeTruthy();
    expect(danglingIdRefs(container)).toEqual([]);

    await fireEvent.input(input, { target: { value: 'zzz' } });
    await tick();

    expect(container.querySelector('[role="listbox"]')).toBeNull();
    expect(danglingIdRefs(container)).toEqual([]);
  });

  it('resolves every CommandPalette reference while closed, open and empty', async () => {
    const closed = render(CommandPalette, {
      props: { id: 'gate-palette-closed', title: 'Jump to', label: 'Search', items, open: false }
    });
    const opening = render(CommandPalette, {
      props: { id: 'gate-palette-open', title: 'Jump to', label: 'Search', items, open: true }
    });

    expect(closed.container.querySelector('[role="listbox"]')).toBeNull();
    expect(danglingIdRefs(closed.container)).toEqual([]);
    expect(danglingIdRefs(opening.container)).toEqual([]);

    await fireEvent.input(comboboxInput(opening.container), { target: { value: 'zzz' } });
    await tick();

    expect(opening.container.querySelector('[role="listbox"]')).toBeNull();
    expect(danglingIdRefs(opening.container)).toEqual([]);
  });

  it('resolves every Tabs reference across two instances and a selection', async () => {
    const first = render(Tabs, { props: { tabs, label: 'Sections', children: panel } });
    const second = render(Tabs, { props: { tabs, label: 'Sections', children: panel } });

    for (const { container } of [first, second]) {
      expect(container.querySelectorAll('[role="tabpanel"]')).toHaveLength(tabs.length);
      expect(danglingIdRefs(container)).toEqual([]);
    }

    const nextTab = Array.from(first.container.querySelectorAll<HTMLElement>('[role="tab"]'))[1];
    if (!nextTab) throw new Error('Tabs did not render the second tab');

    await fireEvent.click(nextTab);
    await tick();

    for (const { container } of [first, second]) {
      expect(danglingIdRefs(container)).toEqual([]);

      for (const tab of Array.from(container.querySelectorAll<HTMLElement>('[role="tab"]'))) {
        const panel = container.querySelector(`[id="${tab.getAttribute('aria-controls') ?? ''}"]`);
        expect(panel?.getAttribute('aria-labelledby')).toBe(tab.id);
      }
    }
  });
});

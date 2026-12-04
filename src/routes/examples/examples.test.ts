import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, within } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Gallery from './+page.svelte';
import Intake from './intake/+page.svelte';
import Operations from './operations/+page.svelte';
import Settings from './settings/+page.svelte';
import gallerySource from './+page.svelte?raw';
import intakeSource from './intake/+page.svelte?raw';
import operationsSource from './operations/+page.svelte?raw';
import settingsSource from './settings/+page.svelte?raw';

function defineDialogMethods() {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    writable: true,
    value(this: HTMLDialogElement) {
      this.open = true;
    }
  });

  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    writable: true,
    value(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    }
  });
}

beforeEach(defineDialogMethods);

afterEach(() => {
  vi.restoreAllMocks();
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal;
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close;
});

const componentsDir = resolve(process.cwd(), 'src/lib/components');
const indexSource = readFileSync(resolve(process.cwd(), 'src/lib/index.ts'), 'utf8');
const tokensSource = readFileSync(resolve(process.cwd(), 'src/lib/tokens/tokens.css'), 'utf8');

const exportedComponents = new Set(
  [...indexSource.matchAll(/from '\.\/components\/([^']+\.svelte)'/g)].map((match) => match[1])
);

const definedTokens = new Set(
  [...tokensSource.matchAll(/(--fw-[a-z0-9-]+)\s*:/g)].map((match) => match[1])
);

const pages = [
  { name: 'examples/+page.svelte', source: gallerySource },
  { name: 'examples/operations/+page.svelte', source: operationsSource },
  { name: 'examples/intake/+page.svelte', source: intakeSource },
  { name: 'examples/settings/+page.svelte', source: settingsSource }
];

function importedSpecifiers(source: string): string[] {
  const specifiers: string[] = [];
  for (const match of source.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)) {
    specifiers.push(match[1]);
  }
  return specifiers;
}

function isAllowedSpecifier(specifier: string): boolean {
  if (specifier === 'svelte') return true;
  if (specifier.startsWith('$app/')) return true;
  if (specifier.startsWith('$lib/tokens/')) return true;
  if (specifier.startsWith('$lib/components/') && specifier.endsWith('.svelte')) return true;
  return false;
}

describe('examples gallery', () => {
  it('renders the heading, the illustrative note and a link to each scene', () => {
    render(Gallery);

    expect(screen.getByRole('heading', { level: 1, name: 'Composed pages' })).toBeTruthy();
    expect(screen.getByText(/not exported/)).toBeTruthy();

    const operations = screen.getByRole('link', { name: /Open the Operations scene/ });
    expect(operations.getAttribute('href')).toBe('/examples/operations');

    const intake = screen.getByRole('link', { name: /Open the Intake scene/ });
    expect(intake.getAttribute('href')).toBe('/examples/intake');

    const settings = screen.getByRole('link', { name: /Open the Settings scene/ });
    expect(settings.getAttribute('href')).toBe('/examples/settings');
  });
});

describe('operations example', () => {
  it('renders the shell, key figures, queue, capacity and events', () => {
    const { container } = render(Operations);

    expect(screen.getByRole('heading', { level: 1, name: 'Operations' })).toBeTruthy();
    const main = screen.getByRole('main');
    expect(main.id).toBe('fw-main');
    expect(container.querySelector('main#fw-main')).toBe(main);
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeTruthy();
    expect(screen.getByRole('table', { name: 'Orders in flight' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Orders in flight' })).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Pick rate' })).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Pack rate' })).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Shift progress' })).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Recent operations events' })).toBeTruthy();
  });

  it('updates the stat window from the segmented control', async () => {
    render(Operations);

    expect(screen.getByText('42')).toBeTruthy();

    await fireEvent.click(screen.getByRole('radio', { name: 'Week' }));

    expect(screen.getByText('96')).toBeTruthy();
    expect(screen.queryByText('42')).toBeNull();
    expect(screen.getByText(/Showing this week/)).toBeTruthy();
  });

  it('pages the queue with local state', async () => {
    render(Operations);

    expect(screen.getByText('FW-1042')).toBeTruthy();
    expect(screen.queryByText('FW-1046')).toBeNull();

    await fireEvent.click(screen.getByRole('button', { name: 'Next page' }));

    expect(screen.getByText('FW-1046')).toBeTruthy();
    expect(screen.queryByText('FW-1042')).toBeNull();
  });
});

describe('intake example', () => {
  it('renders the shell, the stepper, the sample lines and the checks', () => {
    render(Intake);

    expect(screen.getByRole('heading', { level: 1, name: 'Intake' })).toBeTruthy();
    const main = screen.getByRole('main');
    expect(main.id).toBe('fw-main');
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Intake progress' })).toBeTruthy();
    expect(screen.getByRole('spinbutton', { name: 'Blueprint grid' })).toBeTruthy();
    expect(screen.getByText('1 line needs review')).toBeTruthy();
  });

  it('pluralises the discrepancy alert when two lines differ', async () => {
    render(Intake);

    const film = screen.getByRole('spinbutton', { name: 'Drafting film' });
    await fireEvent.input(film, { target: { value: '5' } });

    expect(screen.getByText('2 lines need review')).toBeTruthy();
  });

  it('clears the discrepancy alert when every count matches', async () => {
    render(Intake);

    const graphPaper = screen.getByRole('spinbutton', { name: 'Graph paper' });
    await fireEvent.input(graphPaper, { target: { value: '4' } });

    expect(screen.getByText(/Every line matches/)).toBeTruthy();
    expect(screen.queryByText(/lines need review/)).toBeNull();
  });

  it('confirms the post once and locks the count', async () => {
    render(Intake);

    await fireEvent.click(screen.getByRole('button', { name: 'Post intake' }));
    await tick();

    const dialog = screen.getByRole('alertdialog', { name: 'Post this intake?' });
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Post intake' }));
    await tick();

    expect(screen.getByText('Intake posted')).toBeTruthy();
    expect(screen.getAllByText('Posted').length).toBeGreaterThan(0);

    const post = screen.getByRole('button', { name: 'Post intake' }) as HTMLButtonElement;
    expect(post.disabled).toBe(true);
  });
});

describe('settings example', () => {
  it('renders the shell, the tabs and the save bar', () => {
    render(Settings);

    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeTruthy();
    expect(screen.getByRole('main').id).toBe('fw-main');
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeTruthy();
    expect(screen.getByRole('tablist', { name: 'Settings sections' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'General' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Notifications' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Access' })).toBeTruthy();
    expect(screen.getByText('All changes saved.')).toBeTruthy();
  });

  it('switches the panel when a tab is selected', async () => {
    render(Settings);

    expect(screen.getByRole('textbox', { name: 'Workspace name' })).toBeTruthy();

    await fireEvent.click(screen.getByRole('tab', { name: 'Notifications' }));

    expect(screen.getByText('Daily digest')).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: 'Workspace name' })).toBeNull();
  });

  it('marks changes dirty, saves with a toast and resets the seed', async () => {
    render(Settings);

    const save = screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement;
    expect(save.disabled).toBe(true);

    const name = screen.getByRole('textbox', { name: 'Workspace name' });
    await fireEvent.input(name, { target: { value: 'Northwind' } });

    expect(screen.getByText('You have unsaved changes.')).toBeTruthy();
    expect(save.disabled).toBe(false);

    await fireEvent.click(save);

    expect(screen.getByText('Settings saved')).toBeTruthy();

    await fireEvent.click(screen.getByRole('button', { name: 'Reset' }));

    expect((name as HTMLInputElement).value).toBe('Design Kit');
    expect(screen.queryByText('Settings saved')).toBeNull();
  });

  it('adds a pending member on invite', async () => {
    render(Settings);

    await fireEvent.click(screen.getByRole('tab', { name: 'Access' }));
    expect(screen.getByRole('table', { name: 'Workspace members' })).toBeTruthy();

    await fireEvent.click(screen.getByRole('button', { name: 'Invite member' }));

    expect(screen.getByText('Pending invite')).toBeTruthy();
    const invite = screen.getByRole('button', { name: 'Invite member' }) as HTMLButtonElement;
    expect(invite.disabled).toBe(true);
  });

  it('confirms the delete once and shows the local result', async () => {
    render(Settings);

    await fireEvent.click(screen.getByRole('tab', { name: 'Access' }));
    await fireEvent.click(screen.getByRole('button', { name: 'Delete workspace' }));
    await tick();

    const dialog = screen.getByRole('alertdialog', { name: 'Delete this workspace?' });
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Delete workspace' }));
    await tick();

    expect(
      screen.getByText('This scene has hidden the workspace locally. Reloading brings it back.')
    ).toBeTruthy();
    expect(screen.getAllByText('Workspace deleted').length).toBeGreaterThan(0);
  });
});

describe('examples source audit', () => {
  it.each(pages)('$name imports only public components and tokens', ({ name, source }) => {
    const specifiers = importedSpecifiers(source);
    expect(specifiers.length).toBeGreaterThan(0);

    for (const specifier of specifiers) {
      expect(isAllowedSpecifier(specifier), `${name} imports ${specifier}`).toBe(true);

      if (specifier.startsWith('$lib/components/')) {
        const file = specifier.slice('$lib/components/'.length);
        expect(() => readFileSync(resolve(componentsDir, file)), `${file} exists`).not.toThrow();
        expect(exportedComponents.has(file), `${file} is exported from src/lib/index.ts`).toBe(true);
      }
    }
  });

  it.each(pages)('$name uses no private selectors and no clock', ({ name, source }) => {
    expect(source, `${name} uses :global(`).not.toMatch(/:global\s*\(/);
    expect(source, `${name} uses new Date(`).not.toMatch(/new\s+Date\s*\(/);
    expect(source, `${name} uses Date.now(`).not.toMatch(/Date\s*\.\s*now\s*\(/);
  });

  it.each(pages)('$name references only defined tokens', ({ name, source }) => {
    const used = [...source.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((match) => match[1]);
    expect(used.length).toBeGreaterThan(0);

    for (const token of used) {
      expect(token.startsWith('--fw-'), `${name} references ${token}`).toBe(true);
      expect(definedTokens.has(token), `${name} references defined ${token}`).toBe(true);
    }
  });
});

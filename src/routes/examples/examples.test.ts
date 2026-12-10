import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, within } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Gallery from './+page.svelte';
import Intake from './intake/+page.svelte';
import Operations from './operations/+page.svelte';
import Orders from './orders/+page.svelte';
import Sales from './sales/+page.svelte';
import Settings from './settings/+page.svelte';
import SignIn from './sign-in/+page.svelte';
import gallerySource from './+page.svelte?raw';
import intakeSource from './intake/+page.svelte?raw';
import operationsSource from './operations/+page.svelte?raw';
import ordersSource from './orders/+page.svelte?raw';
import salesSource from './sales/+page.svelte?raw';
import settingsSource from './settings/+page.svelte?raw';
import signInSource from './sign-in/+page.svelte?raw';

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
  { name: 'examples/settings/+page.svelte', source: settingsSource },
  { name: 'examples/orders/+page.svelte', source: ordersSource },
  { name: 'examples/sales/+page.svelte', source: salesSource },
  { name: 'examples/sign-in/+page.svelte', source: signInSource }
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
    expect(screen.getAllByRole('link', { name: /^Open the .+ scene$/ })).toHaveLength(6);

    const operations = screen.getByRole('link', { name: /Open the Operations scene/ });
    expect(operations.getAttribute('href')).toBe('/examples/operations');

    const intake = screen.getByRole('link', { name: /Open the Intake scene/ });
    expect(intake.getAttribute('href')).toBe('/examples/intake');

    const settings = screen.getByRole('link', { name: /Open the Settings scene/ });
    expect(settings.getAttribute('href')).toBe('/examples/settings');

    const orders = screen.getByRole('link', { name: /Open the Orders scene/ });
    expect(orders.getAttribute('href')).toBe('/examples/orders');

    const sales = screen.getByRole('link', { name: /Open the Sales scene/ });
    expect(sales.getAttribute('href')).toBe('/examples/sales');

    const signIn = screen.getByRole('link', { name: /Open the Sign in scene/ });
    expect(signIn.getAttribute('href')).toBe('/examples/sign-in');
  });
});

describe('operations example', () => {
  it('renders the shell, key figures, queue, capacity and events', () => {
    const { container } = render(Operations);

    expect(screen.getByRole('heading', { level: 1, name: 'Operations' })).toBeTruthy();
    const main = screen.getByRole('main');
    expect(main.id).toBe('fw-main');
    expect(container.querySelector('main#fw-main')).toBe(main);
    expect(screen.getByRole('navigation', { name: 'Operations sections' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Review queue' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ada Lovelace' })).toBeTruthy();
    expect(screen.getByRole('table', { name: 'Orders in flight' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Orders in flight' })).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Pick rate' })).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Pack rate' })).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Shift progress' })).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Recent operations events' })).toBeTruthy();
  });

  it('marks the selected sidebar section as the current location', async () => {
    render(Operations);

    const queue = screen.getByRole('link', { name: 'Queue' });
    expect(queue.getAttribute('aria-current')).toBe('location');

    await fireEvent.click(screen.getByRole('link', { name: 'Capacity' }));

    expect(screen.getByRole('link', { name: 'Capacity' }).getAttribute('aria-current')).toBe(
      'location'
    );
    expect(queue.getAttribute('aria-current')).toBeNull();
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

describe('orders example', () => {
  it('renders the shell, the dashboard figures, the runs table and the filter', () => {
    render(Orders);

    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeTruthy();
    expect(screen.getByRole('main').id).toBe('fw-main');
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeTruthy();
    expect(screen.getByText('Attention')).toBeTruthy();
    expect(screen.getByRole('tablist', { name: 'Orders sections' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Dashboard' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Run detail' })).toBeTruthy();
    expect(screen.getByText('128')).toBeTruthy();
    expect(screen.getByRole('table', { name: "Today's runs" })).toBeTruthy();
    expect(screen.getByRole('switch', { name: 'Show cancelled' })).toBeTruthy();
  });

  it('changes every figure and the table note with the report window', async () => {
    render(Orders);

    expect(screen.getByText('128')).toBeTruthy();

    await fireEvent.click(screen.getByRole('radio', { name: 'Week' }));

    expect(screen.getByText('604')).toBeTruthy();
    expect(screen.queryByText('128')).toBeNull();
    expect(screen.getByRole('table', { name: "This week's runs" })).toBeTruthy();
    expect(screen.getByText(/Showing this week/)).toBeTruthy();
  });

  it('shows the cancelled run only when the switch is on', async () => {
    render(Orders);

    expect(screen.queryByText('Cancelled by the sender six minutes after delivery.')).toBeNull();

    await fireEvent.click(screen.getByRole('switch', { name: 'Show cancelled' }));

    expect(
      screen.getByText('Cancelled by the sender six minutes after delivery.')
    ).toBeTruthy();
  });

  it('opens the run detail from a row and returns to the dashboard', async () => {
    render(Orders);

    await fireEvent.click(screen.getByRole('link', { name: 'PO-2046 oxide wash' }));

    expect(screen.getByRole('tab', { name: 'Run detail' }).getAttribute('aria-selected')).toBe(
      'true'
    );
    expect(screen.getByText('Run PO-2046')).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Run pipeline' })).toBeTruthy();
    expect(screen.getByText('4 lines need review')).toBeTruthy();

    const matchSummary = screen.getByText('Product match');
    expect(matchSummary.getAttribute('aria-expanded')).toBe('false');

    await fireEvent.click(matchSummary);
    await tick();

    expect(matchSummary.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('table', { name: 'Product matches' })).toBeTruthy();

    await fireEvent.click(screen.getByRole('button', { name: 'Back to dashboard' }));

    expect(screen.getByRole('table', { name: "Today's runs" })).toBeTruthy();
    expect(screen.queryByText('Run PO-2046')).toBeNull();
  });

  it('shows the clicked run in the detail, not a fixed sample', async () => {
    render(Orders);

    await fireEvent.click(screen.getByRole('link', { name: 'PO-2048 blueprint grid' }));

    expect(screen.getByText('Run PO-2048')).toBeTruthy();
    expect(screen.queryByText('Run PO-2046')).toBeNull();
    expect(screen.getByText('PO-2048')).toBeTruthy();
    expect(screen.queryByText('4 lines need review')).toBeNull();
  });

  it('opens every visible run with its own reference', async () => {
    render(Orders);

    const visibleRuns = [
      ['PO-2048 blueprint grid', 'Run PO-2048'],
      ['PO-2047 drafting film', 'Run PO-2047'],
      ['PO-2046 oxide wash', 'Run PO-2046'],
      ['PO-2045 ledger tape', 'Run PO-2045']
    ];

    for (const [subject, reference] of visibleRuns) {
      await fireEvent.click(screen.getByRole('link', { name: subject }));

      expect(screen.getByText(reference)).toBeTruthy();
      expect(screen.getByRole('list', { name: 'Run pipeline' })).toBeTruthy();

      await fireEvent.click(screen.getByRole('button', { name: 'Back to dashboard' }));
    }
  });
});

describe('sales example', () => {
  it('renders the shell, the figures, targets, products, channels and recent sales', () => {
    render(Sales);

    expect(screen.getByRole('heading', { level: 1, name: 'Sales' })).toBeTruthy();
    expect(screen.getByRole('main').id).toBe('fw-main');
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeTruthy();
    expect(screen.getByText('£48,210')).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Revenue to target' })).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Units to target' })).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Direct share' })).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Marketplace share' })).toBeTruthy();
    expect(screen.getByRole('table', { name: 'Top products' })).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Recent sales' })).toBeTruthy();
  });

  it('changes every figure, product row, channel share and sale with the period', async () => {
    render(Sales);

    expect(screen.getByText('£48,210')).toBeTruthy();
    expect(screen.getByText('£18,540')).toBeTruthy();
    expect(screen.getByText('46%')).toBeTruthy();
    expect(screen.getByText('Order SO-1180')).toBeTruthy();

    await fireEvent.click(screen.getByRole('radio', { name: 'Week' }));

    expect(screen.getByText('£286,400')).toBeTruthy();
    expect(screen.queryByText('£48,210')).toBeNull();
    expect(screen.getByText('£129,780')).toBeTruthy();
    expect(screen.queryByText('£18,540')).toBeNull();
    expect(screen.getByText('44%')).toBeTruthy();
    expect(screen.queryByText('46%')).toBeNull();
    expect(screen.getByText('Order SO-1240')).toBeTruthy();
    expect(screen.queryByText('Order SO-1180')).toBeNull();
    expect(screen.getByText(/Showing this week/)).toBeTruthy();
  });
});

describe('sign-in example', () => {
  function emailField() {
    return screen.getByRole('textbox', { name: 'Company email' }) as HTMLInputElement;
  }

  function submit() {
    const form = document.querySelector('form');
    if (!form) throw new Error('sign-in form is missing');
    return fireEvent.submit(form);
  }

  it('renders the company-email form with a submit and an SSO action', () => {
    render(SignIn);

    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeTruthy();
    expect(emailField().type).toBe('email');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with SSO' })).toBeTruthy();
  });

  it('rejects an empty email without leaving the form', async () => {
    render(SignIn);

    await submit();

    expect(screen.getByText('Enter your company email to continue.')).toBeTruthy();
    expect(emailField()).toBeTruthy();
    expect(screen.queryByText(/sent a sign-in link/)).toBeNull();
  });

  it('rejects a personal domain and keeps the entered address', async () => {
    render(SignIn);

    await fireEvent.input(emailField(), { target: { value: 'ada@gmail.com' } });
    await submit();

    expect(screen.getByText(/ending in @ultus\.net/)).toBeTruthy();
    expect(emailField().value).toBe('ada@gmail.com');
  });

  it('accepts a company address and names it in the sent state', async () => {
    render(SignIn);

    await fireEvent.input(emailField(), { target: { value: ' Ada@Ultus.net ' } });
    await submit();

    expect(screen.getByText(/sent a sign-in link to ada@ultus\.net/)).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: 'Company email' })).toBeNull();
  });

  it('restores the form with the address after Use a different email', async () => {
    render(SignIn);

    await fireEvent.input(emailField(), { target: { value: 'ada@ultus.net' } });
    await submit();
    await fireEvent.click(screen.getByRole('button', { name: 'Use a different email' }));

    expect(emailField().value).toBe('ada@ultus.net');
    expect(screen.queryByText(/sent a sign-in link/)).toBeNull();
  });

  it('shows the SSO notice, stops at the redirect and returns to the form', async () => {
    const { container } = render(SignIn);
    const before = window.location.href;

    await fireEvent.click(screen.getByRole('button', { name: 'Continue with SSO' }));
    expect(screen.getByText(/stops at the redirect/)).toBeTruthy();
    expect(window.location.href).toBe(before);
    expect(container.querySelector('a[href^="http"]')).toBeNull();

    await fireEvent.click(screen.getByRole('button', { name: 'Use a different email' }));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeTruthy();
  });
});

describe('examples source audit', () => {
  it.each(pages)('$name imports only public components and tokens', ({ name, source }) => {
    const specifiers = importedSpecifiers(source);
    expect(specifiers.length).toBeGreaterThan(0);

    for (const specifier of specifiers) {
      const allowed = isAllowedSpecifier(specifier);
      expect(allowed, `${name} imports ${specifier}`).toBe(true);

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

describe('scene header rhythm', () => {
  const scenes = [
    { name: 'intake', source: intakeSource, head: '.intake-head', text: '.intake-head__text' },
    { name: 'operations', source: operationsSource, head: '.ops-head', text: '.ops-head__text' },
    { name: 'orders', source: ordersSource, head: '.orders-head', text: '.orders-head__text' },
    { name: 'sales', source: salesSource, head: '.sales-head', text: '.sales-head__text' },
    { name: 'settings', source: settingsSource, head: '.settings-head', text: '.settings-head__text' }
  ];

  function cssBlock(source: string, selector: string): string {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(source)?.[1] ?? '';
  }

  it.each(scenes)('$name header shares the scene rhythm', ({ name, source, head, text }) => {
    expect(cssBlock(source, head), `${name} header margin`).toContain(
      'margin-block-end: var(--fw-space-3)'
    );
    expect(cssBlock(source, text), `${name} header width`).toContain('max-width: 60ch');
  });
});

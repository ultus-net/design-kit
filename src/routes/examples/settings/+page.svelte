<script lang="ts">
  import Alert from '$lib/components/Alert.svelte';
  import AlertDialog from '$lib/components/AlertDialog.svelte';
  import AppShell from '$lib/components/AppShell.svelte';
  import Badge from '$lib/components/Badge.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Input from '$lib/components/Input.svelte';
  import RadioGroup from '$lib/components/RadioGroup.svelte';
  import Select from '$lib/components/Select.svelte';
  import Switch from '$lib/components/Switch.svelte';
  import Table from '$lib/components/Table.svelte';
  import Tabs from '$lib/components/Tabs.svelte';
  import Toast from '$lib/components/Toast.svelte';

  type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'review';

  interface Settings {
    name: string;
    email: string;
    region: string;
    publicProfile: boolean;
    density: string;
    homePage: string;
    enforce2fa: boolean;
    digest: boolean;
    digestFrequency: string;
    digestRecipient: string;
    incidentAlerts: boolean;
    threshold: string;
  }

  interface Member {
    name: string;
    email: string;
    role: string;
    tone: Tone;
    pending?: boolean;
  }

  interface Message {
    id: string;
    tone: 'info' | 'success' | 'warning' | 'danger';
    title: string;
    body?: string;
  }

  // One seed, written back whole on reset so the dirty flag cannot drift.
  const seed: Settings = {
    name: 'Design Kit',
    email: 'support@ultus.net',
    region: 'eu',
    publicProfile: true,
    density: 'comfortable',
    homePage: 'overview',
    enforce2fa: false,
    digest: true,
    digestFrequency: 'daily',
    digestRecipient: 'team@ultus.net',
    incidentAlerts: true,
    threshold: 'high'
  };

  let form = $state<Settings>({ ...seed });
  let saved = $state<Settings>({ ...seed });
  let tab = $state('general');
  let toast = $state<Message[]>([]);
  let deleteOpen = $state(false);
  let deleted = $state(false);

  const members = $state<Member[]>([
    { name: 'Ada Lovelace', email: 'ada@ultus.net', role: 'Owner', tone: 'info' },
    { name: 'Grace Hopper', email: 'grace@ultus.net', role: 'Admin', tone: 'review' },
    { name: 'Alan Turing', email: 'alan@ultus.net', role: 'Viewer', tone: 'neutral' }
  ]);

  const tabs = [
    { id: 'general', label: 'General' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'access', label: 'Access' }
  ];

  const regions = [
    { value: 'eu', label: 'Europe' },
    { value: 'us', label: 'United States' },
    { value: 'apac', label: 'Asia Pacific' }
  ];

  const homePages = [
    { value: 'overview', label: 'Overview' },
    { value: 'orders', label: 'Orders' },
    { value: 'reports', label: 'Reports' }
  ];

  const frequencies = [
    { value: 'daily', label: 'Every morning' },
    { value: 'weekly', label: 'Every Monday' }
  ];

  const densityOptions = [
    { value: 'comfortable', label: 'Comfortable', description: 'More space between rows.' },
    { value: 'compact', label: 'Compact', description: 'Fit more rows on screen.' }
  ];

  const thresholdOptions = [
    { value: 'all', label: 'Every incident' },
    { value: 'high', label: 'High severity only' },
    { value: 'critical', label: 'Critical only' }
  ];

  const dirty = $derived(JSON.stringify(form) !== JSON.stringify(saved));

  function save() {
    saved = { ...form };
    toast = [
      { id: 'saved', tone: 'success', title: 'Settings saved', body: 'Every change is stored in this scene only.' }
    ];
  }

  function reset() {
    form = { ...seed };
    saved = { ...seed };
    toast = [];
  }

  function dismiss(id: string) {
    toast = toast.filter((message) => message.id !== id);
  }

  function invite() {
    if (members.some((member) => member.pending)) return;
    members.push({
      name: 'Pending invite',
      email: 'new.teammate@ultus.net',
      role: 'Viewer',
      tone: 'neutral',
      pending: true
    });
  }

  function confirmDelete() {
    deleted = true;
    toast = [
      {
        id: 'deleted',
        tone: 'danger',
        title: 'Workspace deleted',
        body: 'This scene only hides the workspace locally.'
      }
    ];
  }
</script>

{#snippet brand()}
  <a href="/examples">Design Kit <span class="settings-brand__divider">/</span> Settings</a>
{/snippet}

<AppShell {brand}>
  <div class="settings">
    <Breadcrumbs items={[{ label: 'Examples', href: '/examples' }, { label: 'Settings' }]} />

    <header class="settings-head">
      <div class="settings-head__text">
        <h1 class="settings-head__title">Settings</h1>
        <p class="settings-head__lede">
          Workspace defaults, notification rules and member access. Nothing here leaves the page.
        </p>
      </div>
      <Badge variant={dirty ? 'warning' : 'success'}>{dirty ? 'Unsaved' : 'Saved'}</Badge>
    </header>

    <Tabs {tabs} bind:value={tab} label="Settings sections">
      {#snippet children({ id })}
        {#if id === 'general'}
          <div class="settings-panel">
            <Card title="Workspace">
              <div class="settings-fields">
                <Input label="Workspace name" bind:value={form.name} />
                <Input label="Support email" type="email" bind:value={form.email} />
                <Select label="Region" options={regions} bind:value={form.region} />
              </div>
              <div class="settings-switch">
                <Switch
                  label="Public profile"
                  hint="List this workspace on the public directory."
                  bind:checked={form.publicProfile}
                />
              </div>
            </Card>

            <Card title="Defaults">
              <RadioGroup
                legend="Table density"
                name="density"
                options={densityOptions}
                bind:value={form.density}
              />
              <div class="settings-fields settings-fields--stacked">
                <Select label="Home page" options={homePages} bind:value={form.homePage} />
              </div>
              <div class="settings-switch">
                <Switch
                  label="Require two-factor authentication"
                  hint="Every member must enrol before signing in."
                  bind:checked={form.enforce2fa}
                />
              </div>
            </Card>
          </div>
        {:else if id === 'notifications'}
          <div class="settings-panel">
            <Card title="Email">
              <div class="settings-switch settings-switch--first">
                <Switch
                  label="Daily digest"
                  hint="A single summary of activity each morning."
                  bind:checked={form.digest}
                />
              </div>
              <div class="settings-fields">
                <Select
                  label="Digest frequency"
                  options={frequencies}
                  bind:value={form.digestFrequency}
                  disabled={!form.digest}
                />
                <Input
                  label="Recipient"
                  type="email"
                  bind:value={form.digestRecipient}
                  disabled={!form.digest}
                />
              </div>
            </Card>

            <Card title="Incidents">
              <div class="settings-switch settings-switch--first">
                <Switch
                  label="Incident alerts"
                  hint="Page the on-call rota when an incident opens."
                  bind:checked={form.incidentAlerts}
                />
              </div>
              <RadioGroup
                legend="Severity threshold"
                name="threshold"
                options={thresholdOptions}
                bind:value={form.threshold}
                disabled={!form.incidentAlerts}
              />
            </Card>
          </div>
        {:else}
          <div class="settings-panel">
            <Card title="Members">
              <Table caption="Workspace members">
                <thead>
                  <tr>
                    <th scope="col">Member</th>
                    <th scope="col">Email</th>
                    <th scope="col">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {#each members as member (member.email)}
                    <tr>
                      <td>{member.name}</td>
                      <td>{member.email}</td>
                      <td><Badge variant={member.tone}>{member.role}</Badge></td>
                    </tr>
                  {/each}
                </tbody>
              </Table>
              <div class="settings-invite">
                <Button
                  variant="secondary"
                  disabled={members.some((member) => member.pending)}
                  onclick={invite}
                >
                  Invite member
                </Button>
              </div>
            </Card>

            <Card title="Danger">
              {#if deleted}
                <Alert variant="danger" title="Workspace deleted">
                  This scene has hidden the workspace locally. Reloading brings it back.
                </Alert>
              {:else}
                <Alert variant="warning" title="Deleting is permanent">
                  Every member, setting and report is removed. This cannot be undone.
                </Alert>
                <div class="settings-danger">
                  <Button variant="danger" onclick={() => (deleteOpen = true)}>
                    Delete workspace
                  </Button>
                </div>
              {/if}
            </Card>
          </div>
        {/if}
      {/snippet}
    </Tabs>

    <div class="settings-savebar">
      <p class="settings-savebar__state">{dirty ? 'You have unsaved changes.' : 'All changes saved.'}</p>
      <div class="settings-savebar__actions">
        <Button variant="secondary" disabled={!dirty && !toast.length} onclick={reset}>Reset</Button>
        <Button disabled={!dirty} onclick={save}>Save</Button>
      </div>
    </div>
  </div>
</AppShell>

<AlertDialog
  id="delete-workspace"
  title="Delete this workspace?"
  description="Every member, setting and report is removed. This scene hides the workspace locally and sends nothing."
  confirmLabel="Delete workspace"
  variant="danger"
  bind:open={deleteOpen}
  onconfirm={confirmDelete}
/>

<div class="settings-toast">
  <Toast messages={toast} onDismiss={dismiss} label="Settings notifications" />
</div>

<style>
  .settings {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--fw-space-5);
    padding-block-end: var(--fw-space-10);
  }

  .settings-brand__divider {
    color: var(--fw-text-muted);
  }

  .settings-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--fw-space-4);
  }

  .settings-head__text {
    display: grid;
    gap: var(--fw-space-2);
    max-width: 60ch;
  }

  .settings-head__title {
    margin: 0;
    font-family: var(--fw-font-display);
    font-size: var(--fw-font-size-display-2);
    line-height: var(--fw-line-height-display-2);
  }

  .settings-head__lede {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .settings-panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--fw-space-4);
    min-width: 0;
  }

  .settings-panel > * {
    min-width: 0;
  }

  .settings-fields {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
    gap: var(--fw-space-4);
  }

  .settings-fields--stacked {
    margin-block-start: var(--fw-space-4);
  }

  .settings-switch {
    margin-block-start: var(--fw-space-4);
  }

  .settings-switch--first {
    margin-block-start: 0;
    margin-block-end: var(--fw-space-4);
  }

  .settings-invite {
    margin-block-start: var(--fw-space-4);
  }

  .settings-danger {
    margin-block-start: var(--fw-space-4);
  }

  .settings-savebar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--fw-space-3);
    padding: var(--fw-space-3) var(--fw-space-4);
    border: 1px solid var(--fw-border);
    border-radius: var(--fw-radius-md);
    background: var(--fw-raised);
  }

  .settings-savebar__state {
    margin: 0;
    color: var(--fw-text-muted);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .settings-savebar__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--fw-space-2);
  }

  .settings-toast {
    position: fixed;
    inset-block-end: var(--fw-space-4);
    inset-inline-end: var(--fw-space-4);
    z-index: 10;
  }
</style>

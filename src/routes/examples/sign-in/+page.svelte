<script lang="ts">
  import Alert from '$lib/components/Alert.svelte';
  import AppShell from '$lib/components/AppShell.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Input from '$lib/components/Input.svelte';

  type Step = 'form' | 'sent' | 'sso';

  const domain = 'ultus.net';
  let email = $state('');
  let error = $state('');
  let step = $state<Step>('form');

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (value === '') {
      error = 'Enter your company email to continue.';
      return;
    }
    if (!value.endsWith(`@${domain}`)) {
      error = `Use your company email, ending in @${domain}.`;
      return;
    }
    error = '';
    email = value;
    step = 'sent';
  }

  function continueWithSso() {
    error = '';
    step = 'sso';
  }

  function reset() {
    step = 'form';
  }
</script>

{#snippet brand()}
  <a href="/examples">Design Kit <span class="signin-brand__divider">/</span> Sign in</a>
{/snippet}

<AppShell {brand}>
  <div class="signin">
    <div class="signin-panel">
      <header class="signin-head">
        <h1 class="signin-title">Sign in</h1>
        <p class="signin-lede">
          Every internal flow starts here. Use your company email and we send a sign-in link.
        </p>
      </header>

      <Card>
        {#if step === 'form'}
          <form class="signin-form" onsubmit={submit} novalidate>
            <Input
              label="Company email"
              type="email"
              autocomplete="username"
              placeholder={`ada@${domain}`}
              hint={`Use your @${domain} address.`}
              bind:value={email}
              error={error || undefined}
            />
            <div class="signin-actions">
              <Button type="submit" block>Continue</Button>
              <Button variant="secondary" block onclick={continueWithSso}>Continue with SSO</Button>
            </div>
          </form>
        {:else if step === 'sent'}
          <div class="signin-state">
            <Alert variant="success" title="Check your email">
              We sent a sign-in link to {email}.
            </Alert>
            <Button variant="secondary" onclick={reset}>Use a different email</Button>
          </div>
        {:else}
          <div class="signin-state">
            <Alert variant="info" title="Single sign-on">
              Your identity provider opens in a new window. This scene stops at the redirect.
            </Alert>
            <Button variant="secondary" onclick={reset}>Use a different email</Button>
          </div>
        {/if}
      </Card>

      <p class="signin-note">
        Trouble signing in? Ask your workspace admin to send an invitation.
      </p>
    </div>
  </div>
</AppShell>

<style>
  .signin {
    display: grid;
    justify-items: center;
    padding-block: var(--fw-space-9);
    padding-inline: var(--fw-space-6);
  }

  .signin-panel {
    display: grid;
    gap: var(--fw-space-4);
    width: min(100%, 26rem);
  }

  .signin-head {
    display: grid;
    gap: var(--fw-space-2);
  }

  .signin-title {
    margin: 0;
    font-family: var(--fw-font-display);
    font-size: var(--fw-font-size-display-3);
    font-weight: var(--fw-weight-semibold);
    line-height: var(--fw-line-height-display-3);
  }

  .signin-lede {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-s);
    line-height: var(--fw-line-height-body-s);
  }

  .signin-note {
    margin: 0;
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xs);
    line-height: var(--fw-line-height-body-xs);
  }

  .signin-form,
  .signin-state {
    display: grid;
    gap: var(--fw-space-4);
  }

  .signin-actions {
    display: grid;
    gap: var(--fw-space-2);
  }

  .signin-brand__divider {
    color: var(--fw-text-muted);
  }
</style>

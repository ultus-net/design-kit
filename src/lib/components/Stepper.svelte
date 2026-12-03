<script lang="ts">
  interface Step {
    id: string;
    label: string;
    description?: string;
  }

  type Orientation = 'horizontal' | 'vertical';
  type Status = 'complete' | 'current' | 'upcoming';

  interface Props {
    label: string;
    steps: Step[];
    current: string;
    orientation?: Orientation;
  }

  let { label, steps, current, orientation = 'horizontal' }: Props = $props();

  const currentIndex = $derived(steps.findIndex((step) => step.id === current));

  function statusFor(index: number): Status {
    if (currentIndex < 0) return 'upcoming';
    if (index < currentIndex) return 'complete';
    if (index === currentIndex) return 'current';
    return 'upcoming';
  }
</script>

<ol class="fw-stepper fw-stepper--{orientation}" aria-label={label}>
  {#each steps as step, index (step.id)}
    {@const status = statusFor(index)}
    <li
      class="fw-stepper__step"
      data-status={status}
      aria-current={status === 'current' ? 'step' : undefined}
    >
      <span class="fw-stepper__marker" aria-hidden="true">
        {#if status === 'complete'}✓{:else}{index + 1}{/if}
      </span>
      <span class="fw-stepper__text">
        <span class="fw-stepper__label">{step.label}</span>
        {#if step.description}
          <span class="fw-stepper__description">{step.description}</span>
        {/if}
      </span>
    </li>
  {/each}
</ol>

<style>
  .fw-stepper {
    display: flex;
    gap: var(--fw-space-4);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .fw-stepper--horizontal {
    flex-direction: row;
    align-items: flex-start;
  }

  .fw-stepper--vertical {
    flex-direction: column;
  }

  .fw-stepper__step {
    position: relative;
    display: flex;
    gap: var(--fw-space-3);
    min-width: 0;
  }

  .fw-stepper--horizontal .fw-stepper__step {
    flex: 1;
    flex-direction: column;
    gap: var(--fw-space-2);
  }

  .fw-stepper--horizontal .fw-stepper__step:not(:first-child)::before {
    content: '';
    position: absolute;
    top: var(--fw-space-3);
    right: 100%;
    width: var(--fw-space-4);
    height: 1px;
    background: var(--fw-border);
  }

  .fw-stepper--horizontal .fw-stepper__step[data-status='complete']::before,
  .fw-stepper--horizontal .fw-stepper__step[data-status='current']::before {
    background: var(--fw-accent);
  }

  .fw-stepper__marker {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: var(--fw-space-6);
    height: var(--fw-space-6);
    border: 1px solid var(--fw-border-strong);
    border-radius: var(--fw-radius-full);
    background: var(--fw-raised);
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: 1;
  }

  .fw-stepper__step[data-status='complete'] .fw-stepper__marker {
    border-color: var(--fw-accent);
    background: var(--fw-accent);
    color: var(--fw-on-accent);
  }

  .fw-stepper__step[data-status='current'] .fw-stepper__marker {
    border-color: var(--fw-accent);
    color: var(--fw-accent);
  }

  .fw-stepper__text {
    display: flex;
    flex-direction: column;
    gap: var(--fw-space-1);
    min-width: 0;
  }

  .fw-stepper__label {
    color: var(--fw-text);
    font-size: var(--fw-font-size-body-s);
    font-weight: var(--fw-weight-medium);
    line-height: var(--fw-line-height-body-s);
  }

  .fw-stepper__step[data-status='upcoming'] .fw-stepper__label {
    color: var(--fw-text-muted);
  }

  .fw-stepper__description {
    color: var(--fw-text-muted);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  @media (max-width: 640px) {
    .fw-stepper--horizontal {
      flex-direction: column;
    }

    .fw-stepper--horizontal .fw-stepper__step {
      flex-direction: row;
    }

    .fw-stepper--horizontal .fw-stepper__step::before {
      display: none;
    }
  }
</style>

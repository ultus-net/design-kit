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
  const progress = $derived(
    steps.length > 1 && currentIndex > 0 ? currentIndex / (steps.length - 1) : 0
  );

  function statusFor(index: number): Status {
    if (currentIndex < 0) return 'upcoming';
    if (index < currentIndex) return 'complete';
    if (index === currentIndex) return 'current';
    return 'upcoming';
  }
</script>

<ol
  class="fw-stepper fw-stepper--{orientation}"
  aria-label={label}
  style={`--fw-stepper-progress: ${progress}`}
>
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
    position: relative;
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

  /* One rail from the first marker centre to the last, so the line spans the
     content width. The gradient fills it up to the current step's marker. */
  .fw-stepper--horizontal::before {
    content: '';
    position: absolute;
    top: calc((var(--fw-space-6) - 1px) / 2);
    left: calc(var(--fw-space-6) / 2);
    right: calc(var(--fw-space-6) / 2);
    height: 1px;
    background: linear-gradient(
      to right,
      var(--fw-accent) 0 calc(var(--fw-stepper-progress) * 100%),
      var(--fw-border) calc(var(--fw-stepper-progress) * 100%) 100%
    );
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

  /* The last step is a marker-wide anchor at the right edge, so the rail and
     the steps end on the same margin as the content beneath. Its text hangs
     left from that anchor and does not affect the column widths. */
  .fw-stepper--horizontal .fw-stepper__step:last-child {
    flex: 0 0 var(--fw-space-6);
  }

  .fw-stepper--horizontal .fw-stepper__step:last-child .fw-stepper__text {
    position: absolute;
    top: calc(var(--fw-space-6) + var(--fw-space-2));
    right: 0;
    align-items: flex-end;
    inline-size: max-content;
    max-inline-size: 14rem;
    text-align: right;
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

    .fw-stepper--horizontal::before {
      display: none;
    }

    .fw-stepper--horizontal .fw-stepper__step {
      flex: 1 1 auto;
      flex-direction: row;
    }

    .fw-stepper--horizontal .fw-stepper__step:last-child {
      flex: 1 1 auto;
    }

    .fw-stepper--horizontal .fw-stepper__step:last-child .fw-stepper__text {
      position: static;
      align-items: flex-start;
      inline-size: auto;
      max-inline-size: none;
      text-align: left;
    }
  }
</style>

<script lang="ts">
  import Meter from '$lib/components/Meter.svelte';

  const disks = [
    { label: 'System disk', value: 18, valueText: '18 percent used' },
    { label: 'Data disk', value: 52, valueText: '52 percent used' },
    { label: 'Scratch disk', value: 93, valueText: '93 percent used' }
  ];
</script>

<div class="demo-stack">
  {#each disks as disk (disk.label)}
    <div class="meter-row">
      <div class="meter-head">
        <span class="meter-label">{disk.label}</span>
        <span class="meter-value">{disk.value}%</span>
      </div>
      <Meter
        label={disk.label}
        value={disk.value}
        low={20}
        high={80}
        optimum={0}
        valueText={disk.valueText}
      />
    </div>
  {/each}
</div>

<style>
  .demo-stack {
    display: grid;
    gap: var(--fw-space-4);
    max-width: 320px;
  }

  .meter-row {
    display: grid;
    gap: var(--fw-space-1);
  }

  .meter-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--fw-space-2);
  }

  .meter-label {
    color: var(--fw-text);
    font-family: var(--fw-font-body);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }

  .meter-value {
    color: var(--fw-text-muted);
    font-family: var(--fw-font-mono);
    font-size: var(--fw-font-size-body-xxs);
    line-height: var(--fw-line-height-body-xxs);
  }
</style>

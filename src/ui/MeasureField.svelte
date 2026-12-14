<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { formatSize, parseLengthMm } from '../lib/format/measure';
  import NumberField from './NumberField.svelte';

  type Props = { width: string; height: string };
  let { width = $bindable(), height = $bindable() }: Props = $props();

  const w = $derived(parseLengthMm(width));
  const h = $derived(parseLengthMm(height));
</script>

<div class="mf">
  <div class="pair">
    <NumberField label={it.misure.width} bind:value={width} unit={it.misure.unit} />
    <span class="x" aria-hidden="true">×</span>
    <NumberField label={it.misure.height} bind:value={height} unit={it.misure.unit} />
  </div>
  {#if w && h}<p class="echo num">{formatSize(w, h)}</p>{/if}
</div>

<style>
  .mf { display: flex; flex-direction: column; gap: var(--s2); }
  .pair { display: grid; grid-template-columns: 1fr auto 1fr; align-items: end; gap: var(--s2); }
  .x { font-size: var(--t-display); padding-bottom: var(--s3); color: var(--ink-2); }
  .echo { font-size: var(--t-display); font-weight: 700; }
</style>

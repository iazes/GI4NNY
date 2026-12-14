<script lang="ts">
  import { it } from '../lib/i18n/it';
  import BigButton from './BigButton.svelte';
  import Icon from './Icon.svelte';

  // The most important component: nothing is written before Conferma. Numbers big, never hidden.
  export type ConfirmField = { label: string; value: string; big?: boolean };
  type Props = {
    fields: ConfirmField[];
    transcript?: string;
    busy?: boolean;
    onconfirm: () => void;
    oncorrect: () => void;
    oncancel: () => void;
  };
  let { fields, transcript, busy = false, onconfirm, oncorrect, oncancel }: Props = $props();
</script>

<section class="confirm" aria-label={it.assistant.understood}>
  <h2><span class="mark"><Icon name="check" size={20} /></span>{it.assistant.understood}</h2>
  <dl>
    {#each fields as f (f.label)}
      <div class="f">
        <dt>{f.label}</dt>
        <dd class:big={f.big}>{f.value}</dd>
      </div>
    {/each}
  </dl>
  {#if transcript}
    <details>
      <summary><span>{it.assistant.original}</span><Icon name="chevron-down" size={20} /></summary>
      <p class="muted small">{transcript}</p>
    </details>
  {/if}
  <div class="actions">
    <BigButton icon="check" loading={busy} onclick={onconfirm}>{it.common.confirm}</BigButton>
    <div class="pair">
      <BigButton variant="tonal" disabled={busy} onclick={oncorrect}>{it.common.correct}</BigButton>
      <BigButton variant="tonal" disabled={busy} onclick={oncancel}>{it.common.cancel}</BigButton>
    </div>
  </div>
</section>

<style>
  .confirm {
    background: var(--surface);
    border: 1px solid var(--hairline);
    border-radius: var(--r-lg);
    box-shadow: var(--shadow-1);
    padding: var(--s4) calc(var(--s4) + 2px);
    display: flex;
    flex-direction: column;
    gap: var(--s4);
  }
  h2 { display: flex; align-items: center; gap: var(--s2); font-size: var(--t-body); font-weight: 700; }
  .mark { width: 32px; height: 32px; border-radius: var(--r-full); display: inline-grid; place-items: center; background: var(--accent); color: var(--on-accent); }
  dl { margin: 0; display: flex; flex-direction: column; gap: var(--s3); }
  .f { display: flex; flex-direction: column; gap: 2px; padding-bottom: var(--s3); border-bottom: 1px solid var(--hairline); }
  .f:last-child { border-bottom: 0; padding-bottom: 0; }
  dt { font-size: var(--t-small); color: var(--ink-2); font-weight: 600; }
  dd { margin: 0; overflow-wrap: anywhere; font-size: var(--t-body); font-weight: 600; }
  dd.big { font-size: var(--t-display); font-weight: 600; line-height: 1.15; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
  summary { min-height: var(--tap); display: flex; align-items: center; gap: var(--s2); color: var(--ink-2); font-size: var(--t-small); font-weight: 600; list-style: none; cursor: pointer; }
  summary::-webkit-details-marker { display: none; }
  details[open] summary :global(svg) { transform: rotate(180deg); }
  .actions { display: flex; flex-direction: column; gap: var(--s2); }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s2); }
  @media (prefers-contrast: more) { .confirm { border: 2px solid var(--ink); } }
</style>

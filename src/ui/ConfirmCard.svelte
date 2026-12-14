<script lang="ts">
  import { it } from '../lib/i18n/it';
  import BigButton from './BigButton.svelte';
  import Icon from './Icon.svelte';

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
  <h2>{it.assistant.understood}</h2>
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
    <BigButton variant="secondary" icon="pencil" disabled={busy} onclick={oncorrect}>{it.common.correct}</BigButton>
    <BigButton variant="text" disabled={busy} onclick={oncancel}>{it.common.cancel}</BigButton>
  </div>
</section>

<style>
  .confirm {
    background: var(--surface);
    border: 2px solid var(--line);
    border-radius: var(--r-md);
    padding: var(--s4);
    display: flex;
    flex-direction: column;
    gap: var(--s4);
  }
  dl { margin: 0; display: flex; flex-direction: column; gap: var(--s3); }
  .f { display: flex; flex-direction: column; }
  dt { font-size: var(--t-small); color: var(--ink-2); }
  dd { margin: 0; overflow-wrap: anywhere; }
  dd.big { font-size: var(--t-display); font-weight: 700; line-height: 1.15; font-variant-numeric: tabular-nums; }
  summary { min-height: var(--tap); display: flex; align-items: center; gap: var(--s2); color: var(--ink-2); font-size: var(--t-small); list-style: none; cursor: pointer; }
  summary::-webkit-details-marker { display: none; }
  details[open] summary :global(svg) { transform: rotate(180deg); }
  .actions { display: flex; flex-direction: column; gap: var(--s2); }
</style>

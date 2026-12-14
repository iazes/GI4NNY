<script lang="ts">
  import { it } from '../lib/i18n/it';
  import Icon from './Icon.svelte';

  // The accent circle: peach tinted glass, the only colour in the floating layer.
  export type MicState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';
  type Props = { state?: MicState; size?: 'large' | 'inline'; onclick: () => void };
  let { state = 'idle', size = 'large', onclick }: Props = $props();

  const label = $derived(state === 'listening' ? it.mic.labelListening : it.mic.labelIdle);
</script>

<button class="mic {state} {size}" aria-label={label} aria-pressed={state === 'listening'} {onclick}>
  <span class="ring" aria-hidden="true"></span>
  {#if state === 'thinking'}
    <span class="spin"><Icon name="loader-circle" size={30} /></span>
  {:else if state === 'speaking'}
    <Icon name="volume-2" size={30} />
  {:else}
    <Icon name="mic" size={30} />
  {/if}
</button>

<style>
  .mic {
    position: relative;
    flex: none;
    width: var(--mic);
    height: var(--mic);
    border-radius: var(--r-full);
    color: var(--on-accent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    /* tinted glass: the accent colour carries the emphasis (HIG: colour the background of the primary action) */
    background: color-mix(in srgb, var(--accent) 88%, transparent);
    -webkit-backdrop-filter: var(--glass-blur);
    backdrop-filter: var(--glass-blur);
    border: 1px solid var(--glass-line);
    box-shadow: inset 0 1px 0 var(--glass-edge), var(--glass-shadow);
    transition: transform var(--d-fast) var(--ease-out), background-color var(--d-mid) var(--ease-out);
  }
  .inline { width: var(--tap-primary); height: var(--tap-primary); box-shadow: inset 0 1px 0 var(--glass-edge); }
  .mic:active { transform: scale(0.94); }
  .listening { background: var(--accent-strong); }
  .error { background: var(--danger); color: var(--on-danger); }
  .ring { position: absolute; inset: -6px; border-radius: inherit; border: 3px solid transparent; pointer-events: none; }
  .listening .ring { border-color: var(--accent-strong); animation: pulse 1.4s var(--ease-out) infinite; }
  .spin { display: inline-flex; animation: spin 900ms linear infinite; }
  @keyframes pulse { from { transform: scale(0.9); opacity: 0.9; } to { transform: scale(1.35); opacity: 0; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) {
    .listening .ring { animation: none; }
    .spin { animation: none; }
  }
  @media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
    .mic { background: var(--accent); }
    .listening { background: var(--accent-strong); }
  }
</style>

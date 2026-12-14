<script lang="ts">
  import { it } from '../lib/i18n/it';
  import Icon from './Icon.svelte';

  export type MicState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';
  type Props = { state?: MicState; onclick: () => void };
  let { state = 'idle', onclick }: Props = $props();

  const label = $derived(state === 'listening' ? it.mic.labelListening : it.mic.labelIdle);
</script>

<button class="mic {state}" aria-label={label} aria-pressed={state === 'listening'} {onclick}>
  <span class="ring" aria-hidden="true"></span>
  {#if state === 'thinking'}
    <span class="spin"><Icon name="loader-circle" size={32} /></span>
  {:else if state === 'speaking'}
    <Icon name="volume-2" size={32} />
  {:else}
    <Icon name="mic" size={32} />
  {/if}
</button>

<style>
  .mic {
    position: relative;
    width: var(--mic);
    height: var(--mic);
    border-radius: var(--r-full);
    background: var(--primary);
    color: var(--on-primary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-shadow: var(--shadow-2);
    transition: transform var(--d-fast) var(--ease-out), background-color var(--d-mid) var(--ease-out);
  }
  .mic:active { transform: scale(0.95); }
  .listening { background: var(--accent); color: var(--on-accent); }
  .error { background: var(--danger); color: var(--on-danger); }
  .ring { position: absolute; inset: -6px; border-radius: inherit; border: 3px solid transparent; pointer-events: none; }
  .listening .ring { border-color: var(--accent); animation: pulse 1.4s var(--ease-out) infinite; }
  .spin { display: inline-flex; animation: spin 900ms linear infinite; }
  @keyframes pulse { from { transform: scale(0.9); opacity: 0.9; } to { transform: scale(1.35); opacity: 0; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) {
    .listening .ring { animation: none; border-color: var(--accent); }
    .spin { animation: none; }
  }
</style>

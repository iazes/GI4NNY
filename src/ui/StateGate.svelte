<script lang="ts">
  import type { Snippet } from 'svelte';
  import { it } from '../lib/i18n/it';
  import { store } from '../lib/store/store.svelte';
  import BigButton from './BigButton.svelte';
  import EmptyState from './EmptyState.svelte';

  let { children }: { children: Snippet } = $props();
</script>

{#if store.status === 'loading'}
  <div class="loading" role="status" aria-live="polite">
    <div class="tiles"><div class="sk"></div><div class="sk"></div></div>
    <div class="sk tall"></div><div class="sk short"></div>
    <span class="sr-only">{it.states.loadingTitle}</span>
  </div>
{:else if store.status === 'error'}
  {@const body = store.error === 'unreadable' ? it.states.unreadableBody : store.error === 'newer' ? it.states.newerBody : it.states.errorBody}
  <EmptyState icon="triangle-exclamation-point" title={it.states.errorTitle} {body}>
    <BigButton onclick={() => store.load()}>{it.common.retry}</BigButton>
  </EmptyState>
{:else}
  {@render children()}
{/if}

<style>
  .loading { display: flex; flex-direction: column; gap: var(--s3); padding: var(--s2) 0; }
  .tiles { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s3); }
  .sk { height: 132px; border-radius: var(--r-lg); background: var(--surface); border: 1px solid var(--hairline); animation: pulse 1.2s ease-in-out infinite alternate; }
  .tall { height: 200px; }
  .short { height: 96px; width: 70%; }
  @keyframes pulse { from { opacity: 0.5; } to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .sk { animation: none; } }
</style>

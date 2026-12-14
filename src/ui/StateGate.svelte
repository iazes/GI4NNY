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
    <div class="sk"></div><div class="sk"></div><div class="sk short"></div>
    <span class="sr-only">{it.states.loadingTitle}</span>
  </div>
{:else if store.status === 'error'}
  <EmptyState icon="triangle-exclamation-point" title={it.states.errorTitle} body={it.states.errorBody}>
    <BigButton onclick={() => store.load()}>{it.common.retry}</BigButton>
  </EmptyState>
{:else}
  {@render children()}
{/if}

<style>
  .loading { display: flex; flex-direction: column; gap: var(--s3); padding: var(--s2) 0; }
  .sk { height: 64px; border-radius: var(--r-md); background: var(--line-soft); animation: pulse 1.2s ease-in-out infinite alternate; }
  .short { width: 60%; }
  @keyframes pulse { from { opacity: 0.55; } to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .sk { animation: none; } }
</style>

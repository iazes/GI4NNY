<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import type { BrandName, LucideName } from './icons';

  // Capsule button. Primary = ink fill (one per screen), secondary = white with a hairline,
  // tonal = grey fill, danger = red, text = no fill.
  type Props = {
    variant?: 'primary' | 'secondary' | 'tonal' | 'danger' | 'text';
    icon?: LucideName | BrandName;
    brandIcon?: boolean;
    loading?: boolean;
    disabled?: boolean;
    full?: boolean;
    onclick?: (e: MouseEvent) => void;
    children: Snippet;
  };
  let { variant = 'primary', icon, brandIcon = false, loading = false, disabled = false, full = true, onclick, children }: Props = $props();
</script>

<button
  class="btn {variant}"
  class:full
  class:loading
  disabled={disabled || loading}
  aria-busy={loading || undefined}
  {onclick}
>
  {#if loading}
    <span class="spin"><Icon name="loader-circle" /></span>
  {:else if icon}
    <Icon name={icon} brand={brandIcon} />
  {/if}
  <span class="label">{@render children()}</span>
</button>

<style>
  .btn {
    min-height: var(--tap-primary);
    padding: 0 var(--s5);
    border-radius: var(--r-full);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--s3);
    font-weight: 600;
    font-size: var(--t-body);
    line-height: 1.2;
    text-align: center;
    border: 1px solid transparent;
    transition: transform var(--d-fast) var(--ease-out), background-color var(--d-fast) var(--ease-out);
  }
  .full { width: 100%; }
  .primary { background: var(--primary); color: var(--on-primary); box-shadow: var(--shadow-1); }
  .secondary { background: var(--surface); color: var(--ink); border-color: var(--hairline); box-shadow: var(--shadow-1); }
  .tonal { background: var(--fill); color: var(--ink); }
  .danger { background: var(--danger); color: var(--on-danger); }
  .text { background: transparent; color: var(--ink); min-height: var(--tap); }
  .btn:active:not(:disabled) { transform: scale(0.98); }
  .text:active:not(:disabled), .tonal:active:not(:disabled) { background: var(--hairline); }
  .btn:disabled { opacity: 0.45; }
  .label { min-width: 0; overflow-wrap: anywhere; }
  .spin { display: inline-flex; animation: spin 900ms linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
  @media (prefers-contrast: more) { .secondary, .tonal { border-color: var(--line); } }
</style>

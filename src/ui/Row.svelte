<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import type { LucideName } from './icons';

  export type Tone = 'peach' | 'blue' | 'green' | 'amber' | 'red' | 'lilac';
  type Props = {
    title: string;
    subtitle?: string;
    icon?: LucideName;
    tone?: Tone;
    href?: string;
    onclick?: () => void;
    trailing?: Snippet;
    chevron?: boolean;
    danger?: boolean;
  };
  let { title, subtitle, icon, tone = 'blue', href, onclick, trailing, chevron = false, danger = false }: Props = $props();
</script>

{#snippet inner()}
  {#if icon}<span class="lead t-{danger ? 'red' : tone}" class:danger><Icon name={icon} size={22} /></span>{/if}
  <span class="text">
    <span class="title">{title}</span>
    {#if subtitle}<span class="sub" class:danger>{subtitle}</span>{/if}
  </span>
  {#if trailing}<span class="trail">{@render trailing()}</span>{/if}
  {#if chevron}<span class="chev"><Icon name="chevron-right" size={22} /></span>{/if}
{/snippet}

{#if href}
  <a class="row" class:lead-icon={!!icon} {href}>{@render inner()}</a>
{:else if onclick}
  <button class="row" class:lead-icon={!!icon} {onclick}>{@render inner()}</button>
{:else}
  <div class="row static" class:lead-icon={!!icon}>{@render inner()}</div>
{/if}

<style>
  .row {
    position: relative;
    min-height: 68px;
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--s3);
    padding: var(--s2) var(--s4);
    text-align: left;
    text-decoration: none;
    color: var(--ink);
    background: var(--surface);
    transition: background-color var(--d-fast) var(--ease-out);
  }
  /* Inset separator, aligned with the text like a grouped list. */
  :global(.row + .row)::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    left: var(--s4);
    border-top: 1px solid var(--hairline);
  }
  :global(.row.lead-icon + .row.lead-icon)::before { left: calc(var(--s4) + 40px + var(--s3)); }
  a.row:active, button.row:active { background: var(--surface-2); }
  .lead {
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: var(--r-full);
    display: inline-grid;
    place-items: center;
    color: var(--ink);
  }
  .t-peach { background: var(--tint-peach); }
  .t-blue { background: var(--tint-blue); }
  .t-green { background: var(--tint-green); }
  .t-amber { background: var(--tint-amber); }
  .t-red { background: var(--tint-red); }
  .t-lilac { background: var(--tint-lilac); }
  .lead.danger { color: var(--danger); }
  .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; padding-block: var(--s1); }
  .title { font-size: var(--t-body); font-weight: 600; overflow-wrap: anywhere; line-height: 1.3; }
  .sub { font-size: var(--t-small); color: var(--ink-2); overflow-wrap: anywhere; }
  .sub.danger { color: var(--danger); font-weight: 600; }
  .trail { flex: none; display: inline-flex; align-items: center; gap: 0; margin-right: calc(-1 * var(--s2)); }
  .chev { color: var(--ink-2); display: inline-flex; flex: none; }
</style>

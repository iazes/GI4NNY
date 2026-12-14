<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import type { LucideName } from './icons';

  type Props = {
    title: string;
    subtitle?: string;
    icon?: LucideName;
    href?: string;
    onclick?: () => void;
    trailing?: Snippet;
    chevron?: boolean;
    danger?: boolean;
  };
  let { title, subtitle, icon, href, onclick, trailing, chevron = false, danger = false }: Props = $props();
</script>

{#snippet inner()}
  {#if icon}<span class="lead" class:danger><Icon name={icon} /></span>{/if}
  <span class="text">
    <span class="title">{title}</span>
    {#if subtitle}<span class="sub">{subtitle}</span>{/if}
  </span>
  {#if trailing}<span class="trail">{@render trailing()}</span>{/if}
  {#if chevron}<span class="chev"><Icon name="chevron-right" /></span>{/if}
{/snippet}

{#if href}
  <a class="row" {href}>{@render inner()}</a>
{:else if onclick}
  <button class="row" {onclick}>{@render inner()}</button>
{:else}
  <div class="row static">{@render inner()}</div>
{/if}

<style>
  .row {
    min-height: 64px;
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--s3);
    padding: var(--s3) var(--s4);
    text-align: left;
    text-decoration: none;
    color: var(--ink);
    background: var(--surface);
    border-bottom: 1px solid var(--line-soft);
    transition: background-color var(--d-fast) var(--ease-out);
  }
  .row:last-child { border-bottom: 0; }
  a.row:active, button.row:active { background: var(--line-soft); }
  .lead { color: var(--ink-2); display: inline-flex; }
  .lead.danger { color: var(--danger); }
  .text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .title { font-size: var(--t-body); overflow-wrap: anywhere; }
  .sub { font-size: var(--t-small); color: var(--ink-2); overflow-wrap: anywhere; }
  .trail { flex: none; display: inline-flex; align-items: center; gap: var(--s2); }
  .chev { color: var(--ink-2); display: inline-flex; flex: none; }
</style>

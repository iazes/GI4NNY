<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import type { LucideName } from './icons';

  let { icon, title, body, children }: { icon: LucideName; title: string; body?: string; children?: Snippet } = $props();
</script>

<div class="empty">
  <span class="mark"><Icon name={icon} size={32} /></span>
  <h2>{title}</h2>
  {#if body}<p class="muted">{body}</p>{/if}
  {#if children}<div class="action">{@render children()}</div>{/if}
</div>

<style>
  .empty { display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--s3); padding: var(--s6) var(--s4); }
  .mark { color: var(--ink-2); }
  h2 { font-size: var(--t-title); }
  p { max-width: 28ch; }
  .action { width: 100%; margin-top: var(--s3); }
</style>

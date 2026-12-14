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
  .mark {
    width: 80px; height: 80px; border-radius: var(--r-full); display: grid; place-items: center;
    background: var(--surface); border: 1px solid var(--hairline); box-shadow: var(--shadow-1); color: var(--ink);
  }
  h2 { font-size: var(--t-title); font-weight: 700; }
  p { max-width: 28ch; }
  .action { width: 100%; margin-top: var(--s3); }
</style>

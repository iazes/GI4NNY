<script lang="ts">
  import type { Snippet } from 'svelte';
  import { it } from '../lib/i18n/it';
  import IconButton from './IconButton.svelte';

  type Props = { title: string; onback?: () => void; action?: Snippet };
  let { title, onback, action }: Props = $props();
</script>

<header class="top">
  {#if onback}<IconButton icon="chevron-left" label={it.common.back} onclick={onback} />{/if}
  <h1 class:pad={!onback}>{title}</h1>
  {#if action}<div class="act">{@render action()}</div>{/if}
</header>

<style>
  .top {
    flex: none;
    min-height: var(--topbar);
    display: flex;
    align-items: center;
    gap: var(--s2);
    padding: 0 var(--s2) 0 var(--s2);
    background: var(--bg);
    max-width: var(--content-max);
    width: 100%;
    margin-inline: auto;
  }
  h1 { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pad { padding-left: var(--s2); }
  .act { flex: none; }
</style>

<script lang="ts">
  import type { Snippet } from 'svelte';
  let { children, flush = false }: { children: Snippet; flush?: boolean } = $props();
</script>

<div class="card" class:flush>{@render children()}</div>

<style>
  .card {
    background: var(--surface);
    border-radius: var(--r-md);
    border: 1px solid var(--line-soft);
    box-shadow: var(--shadow-1);
    padding: var(--s4);
    display: flex;
    flex-direction: column;
    gap: var(--s3);
  }
  .flush { padding: 0; overflow: hidden; gap: 0; }
</style>

<script lang="ts">
  import type { Snippet } from 'svelte';
  // Content card: opaque white (never glass), 28 px radius, hairline edge, soft shadow.
  let { children, flush = false }: { children: Snippet; flush?: boolean } = $props();
</script>

<div class="card" class:flush>{@render children()}</div>

<style>
  .card {
    background: var(--surface);
    border-radius: var(--r-lg);
    border: 1px solid var(--hairline);
    box-shadow: var(--shadow-1);
    padding: var(--s4) calc(var(--s4) + 2px);
    display: flex;
    flex-direction: column;
    gap: var(--s3);
  }
  .flush { padding: var(--s1) 0; overflow: hidden; gap: 0; }
</style>

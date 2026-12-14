<script lang="ts">
  import { snack } from './snack.svelte';
</script>

{#if snack.message}
  <div class="snack" role="status" aria-live="polite">
    <span class="msg">{snack.message}</span>
    {#if snack.action}
      <button
        class="act"
        onclick={() => {
          snack.action?.run();
          snack.hide();
        }}>{snack.action.label}</button
      >
    {/if}
  </div>
{/if}

<style>
  .snack {
    position: fixed;
    left: var(--float-gap);
    right: calc(var(--float-gap) * 2 + var(--mic));
    bottom: calc(var(--tabbar) + env(safe-area-inset-bottom) + var(--float-gap) * 2);
    z-index: 30;
    max-width: calc(var(--content-max) - var(--mic) - var(--s6));
    min-height: var(--tap);
    display: flex;
    align-items: center;
    gap: var(--s3);
    padding: var(--s2) var(--s2) var(--s2) var(--s5);
    border-radius: var(--r-lg);
    background: var(--ink);
    color: var(--on-ink);
    box-shadow: var(--shadow-2);
    animation: up var(--d-mid) var(--ease-out);
  }
  .msg { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .act { min-height: var(--tap); padding: 0 var(--s4); border-radius: var(--r-full); font-weight: 700; color: var(--on-ink); background: color-mix(in srgb, var(--on-ink) 16%, transparent); }
  @keyframes up { from { opacity: 0; transform: translateY(8px); } }
</style>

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
    left: var(--pad);
    right: calc(var(--pad) + var(--mic) + var(--s3));
    bottom: calc(var(--tabbar) + env(safe-area-inset-bottom) + var(--s4));
    z-index: 30;
    max-width: calc(var(--content-max) - var(--mic) - var(--s6));
    min-height: var(--tap);
    display: flex;
    align-items: center;
    gap: var(--s3);
    padding: var(--s2) var(--s4);
    border-radius: var(--r-md);
    background: var(--ink);
    color: var(--bg);
    box-shadow: var(--shadow-2);
    animation: up var(--d-mid) var(--ease-out);
  }
  .msg { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .act { min-height: var(--tap); padding: 0 var(--s2); font-weight: 700; color: var(--bg); text-decoration: underline; text-underline-offset: 4px; }
  @keyframes up { from { opacity: 0; transform: translateY(8px); } }
</style>

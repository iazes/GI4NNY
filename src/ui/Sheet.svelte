<script lang="ts">
  import type { Snippet } from 'svelte';
  import { it } from '../lib/i18n/it';

  type Props = { open: boolean; onclose: () => void; title?: string; children: Snippet };
  let { open, onclose, title, children }: Props = $props();

  let dragY = $state(0);
  let dragging = $state(false);
  let startY = 0;
  let startT = 0;

  function down(e: PointerEvent) {
    dragging = true;
    startY = e.clientY;
    startT = performance.now();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!dragging) return;
    dragY = Math.max(0, e.clientY - startY); // 1:1 with the finger, never above rest
  }
  function up() {
    if (!dragging) return;
    dragging = false;
    const velocity = dragY / Math.max(1, performance.now() - startT);
    if (dragY > 120 || velocity > 0.6) onclose();
    dragY = 0;
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'Escape') onclose();
  }
</script>

<svelte:window onkeydown={open ? key : undefined} />

{#if open}
  <div class="scrim" onclick={onclose} role="presentation"></div>
  <div
    class="sheet"
    class:dragging
    role="dialog"
    aria-modal="true"
    aria-label={title}
    style:transform={dragY ? `translateY(${dragY}px)` : undefined}
  >
    <div class="handle" onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up} role="presentation">
      <span></span>
    </div>
    <div class="body">{@render children()}</div>
    <span class="sr-only">{it.common.close}</span>
  </div>
{/if}

<style>
  .scrim {
    position: fixed; inset: 0; background: var(--scrim); z-index: 20;
    animation: fade var(--d-mid) var(--ease-out);
  }
  .sheet {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 21;
    max-height: 88dvh;
    max-width: var(--content-max);
    margin-inline: auto;
    display: flex; flex-direction: column;
    background: var(--bg);
    border-radius: var(--r-lg) var(--r-lg) 0 0;
    box-shadow: var(--shadow-2);
    padding-bottom: env(safe-area-inset-bottom);
    animation: rise var(--d-slow) var(--ease-out);
  }
  .dragging { transition: none; animation: none; }
  .handle { flex: none; height: 32px; display: flex; align-items: center; justify-content: center; touch-action: none; }
  .handle span { width: 48px; height: 5px; border-radius: var(--r-full); background: var(--line); }
  .body { overflow-y: auto; overscroll-behavior: contain; padding: 0 var(--pad) var(--s5); }
  @keyframes rise { from { transform: translateY(100%); } }
  @keyframes fade { from { opacity: 0; } }
</style>

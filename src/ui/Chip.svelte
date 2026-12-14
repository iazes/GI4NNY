<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import type { LucideName } from './icons';

  // Pill chip: a suggestion to tap, or a filter that can be selected (selected = ink filled).
  type Props = { selected?: boolean; icon?: LucideName; role?: 'radio' | 'button'; onclick: () => void; children: Snippet };
  let { selected = false, icon, role = 'button', onclick, children }: Props = $props();
</script>

<button
  class="chip"
  class:selected
  {onclick}
  role={role === 'radio' ? 'radio' : undefined}
  aria-checked={role === 'radio' ? selected : undefined}
>
  {#if icon}<Icon name={icon} size={20} />{/if}
  <span>{@render children()}</span>
</button>

<style>
  .chip {
    position: relative;
    min-height: var(--chip);
    max-width: 100%;
    display: inline-flex;
    align-items: center;
    gap: var(--s2);
    padding: 0 var(--s4);
    border-radius: var(--r-full);
    background: var(--fill);
    color: var(--ink);
    border: 1px solid var(--hairline);
    font-size: var(--t-small);
    font-weight: 600;
    line-height: 1.2;
    text-align: left;
    transition: transform var(--d-fast) var(--ease-out), background-color var(--d-fast) var(--ease-out);
  }
  /* The pill looks 48 px tall; the touch area is 56 px (hard rule). */
  .chip::before { content: ''; position: absolute; inset: calc((var(--chip) - var(--tap)) / 2) 0; }
  .chip span { overflow-wrap: anywhere; }
  .chip:active { transform: scale(0.97); }
  .selected { background: var(--ink); color: var(--on-ink); border-color: var(--ink); }
</style>

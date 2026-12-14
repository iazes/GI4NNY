<script lang="ts">
  import Icon from './Icon.svelte';
  import type { LucideName } from './icons';

  type Tone = 'neutral' | 'ok' | 'warn' | 'danger' | 'info';
  let { label, icon, tone = 'neutral' }: { label: string; icon: LucideName; tone?: Tone } = $props();
</script>

<span class="chip {tone}"><Icon name={icon} size={20} /><span>{label}</span></span>

<style>
  .chip {
    display: inline-flex;
    align-items: center;
    gap: var(--s2);
    min-height: 36px;
    padding: 0 var(--s3);
    border-radius: var(--r-full);
    border: 2px solid currentColor;
    background: var(--surface);
    font-size: var(--t-small);
    font-weight: 600;
    white-space: nowrap;
  }
  .chip span { color: var(--ink); }
  .neutral { color: var(--ink-2); }
  .ok { color: var(--ok); }
  .warn { color: var(--warn-text); }
  .danger { color: var(--danger); }
  .info { color: var(--primary); }
</style>

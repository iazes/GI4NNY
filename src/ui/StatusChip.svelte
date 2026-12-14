<script lang="ts">
  import Icon from './Icon.svelte';
  import type { LucideName } from './icons';

  // Status pill: tinted fill, icon in the status colour, text always ink (7:1+). Never colour alone.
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
    padding: 0 var(--s3) 0 10px;
    border-radius: var(--r-full);
    font-size: var(--t-small);
    font-weight: 600;
    white-space: nowrap;
    color: var(--ink);
  }
  .chip span { color: var(--ink); }
  .neutral { background: var(--fill); color: var(--ink-2); }
  .ok { background: var(--tint-green); color: var(--ok); }
  .warn { background: var(--tint-amber); color: var(--warn-text); }
  .danger { background: var(--tint-red); color: var(--danger); }
  .info { background: var(--tint-blue); color: var(--ink); }
  @media (prefers-contrast: more) { .chip { border: 1px solid var(--line); } }
</style>

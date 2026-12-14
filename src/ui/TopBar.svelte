<script lang="ts">
  import type { Snippet } from 'svelte';
  import { it } from '../lib/i18n/it';
  import IconButton from './IconButton.svelte';

  // Large title that collapses into a small one in the sticky bar while the screen scrolls
  // (scroll-driven animation; without support the large title simply scrolls away).
  type Props = { title: string; eyebrow?: string; onback?: () => void; action?: Snippet };
  let { title, eyebrow, onback, action }: Props = $props();
</script>

<div class="bar" class:back={!!onback}>
  <div class="inner">
    <span class="side">{#if onback}<IconButton icon="chevron-left" label={it.common.back} variant="filled" onclick={onback} />{/if}</span>
    <span class="small" aria-hidden="true">{title}</span>
    <span class="side end">{#if action}{@render action()}{/if}</span>
  </div>
</div>
<header class="large">
  {#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
  <h1>{title}</h1>
</header>

<style>
  .bar {
    position: sticky;
    top: 0;
    z-index: 5;
    min-height: var(--topbar);
    display: flex;
    align-items: center;
  }
  /* Scroll edge effect: the content fades under the bar instead of colliding with it. No blur here. */
  .bar::before {
    content: '';
    position: absolute;
    inset: 0 0 -16px;
    pointer-events: none;
    background: linear-gradient(var(--bg) 55%, transparent);
    opacity: 0;
  }
  .inner {
    position: relative;
    width: 100%;
    max-width: var(--content-max);
    margin-inline: auto;
    padding: 0 var(--s2);
    display: grid;
    grid-template-columns: minmax(var(--tap), 1fr) auto minmax(var(--tap), 1fr);
    align-items: center;
    gap: var(--s2);
  }
  .side { display: flex; align-items: center; gap: var(--s1); }
  .end { justify-content: flex-end; }
  .small {
    font-size: var(--t-body);
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 60vw;
    opacity: 0;
  }
  @supports (animation-timeline: scroll()) {
    .bar::before, .small {
      animation: reveal linear both;
      animation-timeline: scroll();
      animation-range: 8px 64px;
    }
  }
  @keyframes reveal { to { opacity: 1; } }

  .large {
    width: 100%;
    max-width: var(--content-max);
    margin-inline: auto;
    padding: 0 calc(var(--pad) + var(--s1)) var(--s2);
  }
  .bar:not(.back) + .large { margin-top: calc(-1 * var(--s5)); }
  h1 {
    font-size: var(--t-large);
    font-weight: 700;
    line-height: 1.12;
    letter-spacing: -0.02em;
    overflow-wrap: anywhere;
  }
  .eyebrow { color: var(--ink-2); font-size: var(--t-small); font-weight: 600; margin-bottom: 2px; }
</style>

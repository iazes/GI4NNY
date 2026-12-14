<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { router } from '../lib/router.svelte';
  import Icon from './Icon.svelte';
  import type { LucideName } from './icons';

  // Floating glass capsule, detached from the edges. Selected tab: ink capsule behind the icon.
  // Labels stay visible (one older user, no guessing). Label size is fixed like a system tab bar:
  // the bar must keep five labels on one line at any font scale (HIG tab bars do not scale either).
  const tabs: { id: keyof typeof it.tabs; icon: LucideName }[] = [
    { id: 'oggi', icon: 'sun' },
    { id: 'clienti', icon: 'users' },
    { id: 'lavori', icon: 'hammer' },
    { id: 'agenda', icon: 'calendar-days' },
    { id: 'archivio', icon: 'archive' },
  ];
  const sectionOf = (name: string) =>
    ({ preventivi: 'lavori', misure: 'clienti', documenti: 'archivio', certificazioni: 'lavori', impostazioni: 'oggi', 'da-sistemare': 'oggi' } as Record<string, string>)[name] ?? name;
</script>

<nav class="tabbar glass" aria-label={it.common.sections}>
  {#each tabs as tab (tab.id)}
    {@const current = sectionOf(router.route.name) === tab.id}
    <a class="tab" class:current href="#/{tab.id}" aria-current={current ? 'page' : undefined}>
      <span class="pill"><Icon name={tab.icon} size={24} /></span>
      <span class="lbl">{it.tabs[tab.id]}</span>
    </a>
  {/each}
</nav>

<style>
  .tabbar {
    position: fixed;
    z-index: 10;
    left: max(var(--float-gap), calc((100vw - var(--content-max)) / 2 + var(--float-gap)));
    right: max(var(--float-gap), calc((100vw - var(--content-max)) / 2 + var(--float-gap)));
    bottom: calc(env(safe-area-inset-bottom) + var(--float-gap));
    height: var(--tabbar);
    display: flex;
    padding: 4px;
    border-radius: var(--r-full);
    /* Labels sit over scrolling text: the denser fill keeps them readable even where the
       WebView renders no blur (Android, see liquid-glass.md › React Native / Android). */
    background: var(--glass-strong);
  }
  .tab {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    border-radius: var(--r-full);
    text-decoration: none;
    color: var(--ink-2);
  }
  .pill {
    display: inline-grid;
    place-items: center;
    width: 52px;
    height: 34px;
    border-radius: var(--r-full);
    transition: background-color var(--d-mid) var(--ease-out), color var(--d-mid) var(--ease-out);
  }
  .lbl {
    font-size: 16px; /* fixed on purpose (see the note above); 16 px is the app minimum */
    font-weight: 600;
    line-height: 1.15;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }
  .current { color: var(--ink); }
  .current .lbl { font-weight: 700; }
  .current .pill { background: var(--ink); color: var(--on-ink); }
  .tab:active .pill { background: var(--fill); }
  .current:active .pill { background: var(--ink); }
</style>

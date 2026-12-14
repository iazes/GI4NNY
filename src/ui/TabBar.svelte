<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { router } from '../lib/router.svelte';
  import Icon from './Icon.svelte';
  import type { LucideName } from './icons';

  const tabs: { id: keyof typeof it.tabs; icon: LucideName }[] = [
    { id: 'oggi', icon: 'sun' },
    { id: 'clienti', icon: 'users' },
    { id: 'lavori', icon: 'hammer' },
    { id: 'agenda', icon: 'calendar-days' },
    { id: 'archivio', icon: 'archive' },
  ];
  const sectionOf = (name: string) =>
    ({ preventivi: 'lavori', misure: 'clienti', documenti: 'archivio', certificazioni: 'lavori' } as Record<string, string>)[name] ?? name;
</script>

<nav class="tabbar" aria-label={it.common.sections}>
  {#each tabs as tab (tab.id)}
    {@const current = sectionOf(router.route.name) === tab.id}
    <a class="tab" class:current href="#/{tab.id}" aria-current={current ? 'page' : undefined}>
      <span class="pill"><Icon name={tab.icon} size={28} /></span>
      <span class="lbl">{it.tabs[tab.id]}</span>
    </a>
  {/each}
</nav>

<style>
  .tabbar {
    flex: none;
    display: flex;
    min-height: var(--tabbar);
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--surface);
    border-top: 1px solid var(--line);
  }
  .tab {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    text-decoration: none;
    color: var(--ink-2);
    font-size: var(--t-small);
    font-weight: 500;
  }
  .pill { display: inline-flex; padding: 2px 16px; border-radius: var(--r-full); transition: background-color var(--d-fast) var(--ease-out); }
  .current { color: var(--ink); font-weight: 700; }
  .current .pill { background: var(--line-soft); color: var(--primary); }
  .tab:active .pill { background: var(--line-soft); }
  .lbl { overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
</style>

<script lang="ts">
  import { App as CapApp } from '@capacitor/app';
  import { onMount, type Component } from 'svelte';
  import { it } from './lib/i18n/it';
  import { assistantUi } from './lib/assistant-ui.svelte';
  import { config } from './lib/config/config.svelte';
  import { lock } from './lib/native/lock.svelte';
  import { isNative } from './lib/native/platform';
  import { router, isTabRoot } from './lib/router.svelte';
  import { store } from './lib/store/store.svelte';
  import Agenda from './screens/Agenda.svelte';
  import Archivio from './screens/Archivio.svelte';
  import Assistente from './screens/Assistente.svelte';
  import Certificazioni from './screens/Certificazioni.svelte';
  import Cliente from './screens/Cliente.svelte';
  import Clienti from './screens/Clienti.svelte';
  import DaSistemare from './screens/DaSistemare.svelte';
  import Documento from './screens/Documento.svelte';
  import Impostazioni from './screens/Impostazioni.svelte';
  import Lock from './screens/Lock.svelte';
  import Onboarding from './screens/Onboarding.svelte';
  import Lavori from './screens/Lavori.svelte';
  import Lavoro from './screens/Lavoro.svelte';
  import Oggi from './screens/Oggi.svelte';
  import Preventivo from './screens/Preventivo.svelte';
  import SchedaMisure from './screens/SchedaMisure.svelte';
  import Icon from './ui/Icon.svelte';
  import MicButton from './ui/MicButton.svelte';
  import Snackbar from './ui/Snackbar.svelte';
  import TabBar from './ui/TabBar.svelte';

  onMount(() => {
    void config.load().then(() => lock.start());
    store.load();
    const online = () => (store.offline = false);
    const offline = () => (store.offline = true);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);

    // Android Back: close the sheet, then go back, then on a root screen send the app to the background.
    let removeBack: (() => void) | undefined;
    if (isNative()) {
      void CapApp.addListener('backButton', () => {
        if (assistantUi.open) return assistantUi.close();
        if (router.back()) return;
        if (!isTabRoot(router.route)) return router.replace('/oggi');
        void CapApp.minimizeApp();
      }).then((handle) => (removeBack = () => void handle.remove()));
    }
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
      removeBack?.();
    };
  });

  const screens: Record<string, Component> = {
    oggi: Oggi, clienti: Clienti, lavori: Lavori, agenda: Agenda, archivio: Archivio,
    preventivi: Preventivo, misure: SchedaMisure, documenti: Documento,
    certificazioni: Certificazioni, impostazioni: Impostazioni, 'da-sistemare': DaSistemare,
  };
  const Screen = $derived.by((): Component => {
    const r = router.route;
    if (r.name === 'clienti' && r.params[0]) return Cliente;
    if (r.name === 'lavori' && r.params[0]) return Lavoro;
    return screens[r.name] ?? Oggi;
  });
</script>

{#if lock.locked}
  <Lock />
{:else if config.loaded && !config.onboarded && router.route.query.get('onboarding') !== 'skip'}
  <Onboarding />
{:else}
<div class="shell">
  {#if store.offline}
    <div class="offline" role="status"><Icon name="wifi-off" size={20} /><span>{it.states.offline}</span></div>
  {/if}
  <main class="screen"><Screen /></main>
  <TabBar />
  {#if !assistantUi.open}
    <div class="mic">
      <MicButton state={assistantUi.mic} onclick={() => assistantUi.toggle()} />
    </div>
  {/if}
  <Assistente />
  <Snackbar />
</div>
{/if}

<style>
  .shell { display: flex; flex-direction: column; flex: 1; min-height: 0; }
  .screen { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .offline {
    flex: none; display: flex; align-items: center; gap: var(--s2);
    min-height: 40px; padding: var(--s1) var(--pad);
    background: var(--ink); color: var(--bg); font-size: var(--t-small); font-weight: 600;
  }
  .mic {
    position: fixed; z-index: 10;
    right: max(var(--pad), calc((100vw - var(--content-max)) / 2 + var(--pad)));
    bottom: calc(var(--tabbar) + env(safe-area-inset-bottom) + var(--s4));
  }
</style>

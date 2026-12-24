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
  import Conti from './screens/Conti.svelte';
  import Vetri from './screens/Vetri.svelte';
  import Icon from './ui/Icon.svelte';
  import MicButton from './ui/MicButton.svelte';
  import Snackbar from './ui/Snackbar.svelte';
  import { snack } from './ui/snack.svelte';
  import TabBar from './ui/TabBar.svelte';

  onMount(() => {
    void config.load().then(() => lock.start());
    void store.load().then(() => {
      if (store.restoredFrom) snack.show(it.states.restored);
    });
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
    vetri: Vetri, conti: Conti,
  };
  // Each screen starts at the top. The main element is the one scroll container (large titles collapse in it).
  let main: HTMLElement | undefined = $state();
  $effect(() => {
    void router.route.path;
    main?.scrollTo(0, 0);
  });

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
  <!-- While the assistant sheet is open the screen behind it is inert (modal, HIG sheets). -->
  <main class="screen" bind:this={main} inert={assistantUi.open}><Screen /></main>
  <div class="edge" aria-hidden="true"></div>
  <div class="nav" inert={assistantUi.open}><TabBar /></div>
  {#if !assistantUi.open}
    <div class="mic">
      <MicButton state={assistantUi.mic} onclick={() => assistantUi.show()} />
    </div>
  {/if}
  <Assistente />
  <Snackbar />
</div>
{/if}

<style>
  .shell { display: flex; flex-direction: column; flex: 1; min-height: 0; }
  .nav { display: contents; }
  .screen {
    flex: 1; min-height: 0;
    overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;
  }
  .offline {
    flex: none; display: flex; align-items: center; gap: var(--s2);
    min-height: 44px; padding: var(--s1) var(--pad);
    background: var(--ink); color: var(--on-ink); font-size: var(--t-small); font-weight: 600;
  }
  /* The mic floats above the tab bar, on the right where the thumb is. */
  .mic {
    position: fixed; z-index: 11;
    right: max(var(--float-gap), calc((100vw - var(--content-max)) / 2 + var(--float-gap)));
    bottom: calc(var(--tabbar) + env(safe-area-inset-bottom) + var(--float-gap) * 2);
  }
  /* Scroll edge effect (layout.md › Visual hierarchy): content fades out where it meets the
     floating tab bar, instead of showing through the gap under it. */
  .edge {
    position: fixed;
    z-index: 9;
    left: 0;
    right: 0;
    bottom: 0;
    height: calc(var(--tabbar) + var(--float-gap) * 2 + env(safe-area-inset-bottom));
    background: linear-gradient(to bottom, transparent, var(--bg) 55%);
    pointer-events: none;
  }
</style>

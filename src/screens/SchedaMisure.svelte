<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { assistantUi } from '../lib/assistant-ui.svelte';
  import { formatSize } from '../lib/format/measure';
  import { ordineVetri, testoOrdine } from '../lib/calc/vetri';
  import { config } from '../lib/config/config.svelte';
  import { snack } from '../ui/snack.svelte';
  import { daScheda } from '../lib/quote/quote';
  import { toLocalIso } from '../lib/assistant/when';
  import { clienteById, live } from '../lib/store/queries';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const d = $derived(store.dati);
  const s = $derived(live(d.schede).find((x) => x.id === router.route.params[0]));
  const cliente = $derived(clienteById(d, s?.clienteId));

  // One glass order for the whole sheet, with the first profile (TASKS M12).
  async function glassOrder() {
    if (!s) return;
    const g = config.value.glassCalc;
    const profilo = g.profili[0]!;
    const o = ordineVetri(s.righe, g, profilo);
    const text = testoOrdine(o.righe, it.misure.glassOrderIntro(cliente?.nome ?? s.titolo, profilo.nome));
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      /* shown below anyway */
    }
    order = text;
    snack.show(o.scartate.length ? it.misure.glassOrderSkipped(o.scartate.length) : it.misure.glassOrderDone);
  }
  let order = $state('');

  /** A quote from this sheet, priced per m² (SPEC §4.4), then straight to it. */
  function makeQuote() {
    if (!s) return;
    const now = new Date();
    const p = daScheda(s, store.dati, config.value, now, toLocalIso(now));
    store.commit({ ...store.dati, preventivi: [...store.dati.preventivi, p] });
    router.go(`/preventivi/${p.id}`);
  }
</script>

<TopBar title={it.misure.title} onback={() => router.back() || router.replace('/clienti')} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !s}
        <EmptyState icon="ruler" title={it.misure.notFound} />
      {:else}
        <div>
          <h1>{s.titolo}</h1>
          {#if cliente}<p class="muted">{cliente.nome}</p>{/if}
        </div>

        {#if !s.righe.length}
          <EmptyState icon="ruler" title={it.misure.emptyTitle} body={it.misure.emptyBody} />
        {/if}

        {#each s.righe as r (r.id)}
          <Card>
            <p class="prod">{r.prodotto} · {it.misure.pieces(r.quantita)}</p>
            <p class="size num">{formatSize(r.larghezzaMm, r.altezzaMm)}</p>
            <p class="muted">{[r.apertura, r.materiale, r.colore].filter(Boolean).join(' · ')}</p>
            {#if r.vetro}<p class="muted small">{it.misure.glass}: {r.vetro}</p>{/if}
            {#if r.accessori.length}<p class="muted small">{r.accessori.join(', ')}</p>{/if}
            {#if r.note}<p class="small">{r.note}</p>{/if}
          </Card>
        {/each}

        <div class="actions">
          <BigButton icon="receipt-euro" disabled={!s.righe.length} onclick={makeQuote}>{it.preventivo.fromSheet}</BigButton>
          <BigButton variant="secondary" icon="mic" onclick={() => assistantUi.start(it.misure.startPhrase(cliente?.nome ?? ''))}>{it.misure.addByVoice}</BigButton>
          <BigButton variant="secondary" icon="calculator" onclick={() => void glassOrder()}>{it.misure.glassOrder}</BigButton>
          <BigButton variant="secondary" icon="send">{it.misure.sendSupplier}</BigButton>
        </div>
        {#if order}<pre class="order num" aria-live="polite">{order}</pre>{/if}
      {/if}
    </StateGate>
  </div>
</div>

<style>
  .prod { font-weight: 600; overflow-wrap: anywhere; }
  .size { font-size: var(--t-display); font-weight: 700; line-height: 1.15; }
  .actions { display: flex; flex-direction: column; gap: var(--s2); }
  .order { white-space: pre-wrap; font: inherit; padding: var(--s4); border-radius: var(--r-lg); background: var(--surface); border: 1px solid var(--hairline); }
</style>

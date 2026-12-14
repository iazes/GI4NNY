<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { assistantUi } from '../lib/assistant-ui.svelte';
  import { formatSize } from '../lib/format/measure';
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
          <BigButton icon="mic" onclick={() => assistantUi.start(it.misure.startPhrase(cliente?.nome ?? ''))}>{it.misure.addByVoice}</BigButton>
          <BigButton variant="secondary" icon="send">{it.misure.sendSupplier}</BigButton>
        </div>
      {/if}
    </StateGate>
  </div>
</div>

<style>
  .prod { font-weight: 600; overflow-wrap: anywhere; }
  .size { font-size: var(--t-display); font-weight: 700; line-height: 1.15; }
  .actions { display: flex; flex-direction: column; gap: var(--s2); }
</style>

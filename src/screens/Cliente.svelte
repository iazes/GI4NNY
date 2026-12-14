<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { formatDayShort, formatTime } from '../lib/format/date';
  import { formatCents } from '../lib/format/money';
  import { mapsHref, telHref, whatsappHref } from '../lib/native/intents';
  import { clienteById, live, totali } from '../lib/store/queries';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Row from '../ui/Row.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const d = $derived(store.dati);
  const id = $derived(router.route.params[0]);
  const c = $derived(clienteById(d, id));
  const lavori = $derived(live(d.lavori).filter((l) => l.clienteId === id));
  const preventivi = $derived(live(d.preventivi).filter((p) => p.clienteId === id));
  const eventi = $derived(live(d.eventi).filter((e) => e.clienteId === id && !e.fatto));
  const documenti = $derived(live(d.documenti).filter((x) => x.clienteId === id));
  const phone = $derived(c?.telefoni[0]);
  const address = $derived(c?.indirizzi[0]?.testo);
  const go = (url: string) => (location.href = url);
</script>

<TopBar title={it.tabs.clienti} onback={() => router.back() || router.replace('/clienti')} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !c}
        <EmptyState icon="user" title={it.clienti.notFound} />
      {:else}
        <h1 class="name">{c.nome}</h1>
        <div class="actions3">
          <BigButton variant="secondary" icon="phone" disabled={!phone} onclick={() => phone && go(telHref(phone))}>{it.clienti.call}</BigButton>
          <BigButton variant="secondary" icon="whatsapp" brandIcon disabled={!phone} onclick={() => phone && go(whatsappHref(phone))}>{it.clienti.whatsapp}</BigButton>
          <BigButton variant="secondary" icon="navigation" disabled={!address} onclick={() => address && go(mapsHref(address))}>{it.clienti.navigate}</BigButton>
        </div>
        <BigButton icon="file-plus" onclick={() => router.go('/preventivi/p03')}>{it.clienti.newQuote}</BigButton>

        <section class="section">
          <h2>{it.clienti.jobs}</h2>
          <Card flush>
            {#each lavori as l (l.id)}<Row title={l.titolo} subtitle={it.lavori.states[l.stato]} href="#/lavori/{l.id}" chevron />{:else}<Row title={it.clienti.nothingYet} />{/each}
          </Card>
        </section>
        <section class="section">
          <h2>{it.clienti.quotes}</h2>
          <Card flush>
            {#each preventivi as p (p.id)}
              <Row title={it.preventivo.number(p.numero)} subtitle="{it.preventivo.states[p.stato]} · {formatCents(totali(p).totale)}" href="#/preventivi/{p.id}" chevron />
            {:else}<Row title={it.clienti.nothingYet} />{/each}
          </Card>
        </section>
        <section class="section">
          <h2>{it.clienti.events}</h2>
          <Card flush>
            {#each eventi as e (e.id)}
              <Row title={e.titolo} subtitle="{formatDayShort(new Date(e.inizio))} · {formatTime(new Date(e.inizio))}" />
            {:else}<Row title={it.clienti.nothingYet} />{/each}
          </Card>
        </section>
        <section class="section">
          <h2>{it.clienti.documents}</h2>
          <Card flush>
            {#each documenti as x (x.id)}<Row title={x.titolo} subtitle={it.archivio.types[x.tipo]} href="#/documenti/{x.id}" chevron />{:else}<Row title={it.clienti.nothingYet} />{/each}
          </Card>
        </section>
        <section class="section">
          <h2>{it.clienti.notes}</h2>
          <Card><p>{c.note ?? it.clienti.noNotes}</p></Card>
        </section>
      {/if}
    </StateGate>
  </div>
</div>

<style>
  .name { font-size: var(--t-display); font-weight: 700; line-height: 1.15; overflow-wrap: anywhere; }
  .actions3 { display: grid; grid-template-columns: 1fr; gap: var(--s2); }
</style>

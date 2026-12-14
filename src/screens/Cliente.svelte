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
  import Icon from '../ui/Icon.svelte';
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

<TopBar title={c?.nome ?? it.tabs.clienti} eyebrow={c ? it.clienti.eyebrow : undefined} onback={() => router.back() || router.replace('/clienti')} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !c}
        <EmptyState icon="user" title={it.clienti.notFound} />
      {:else}
        {#if address}<p class="addr">{address}</p>{/if}
        <div class="quick">
          <button class="qa" disabled={!phone} onclick={() => phone && go(telHref(phone))}>
            <span class="qi t-green"><Icon name="phone" /></span><span>{it.clienti.call}</span>
          </button>
          <button class="qa" disabled={!phone} onclick={() => phone && go(whatsappHref(phone))}>
            <span class="qi t-green wa"><Icon name="whatsapp" brand /></span><span>{it.clienti.whatsapp}</span>
          </button>
          <button class="qa" disabled={!address} onclick={() => address && go(mapsHref(address))}>
            <span class="qi t-blue"><Icon name="navigation" /></span><span>{it.clienti.navigate}</span>
          </button>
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
  .addr { color: var(--ink-2); margin-top: calc(-1 * var(--s4)); padding-inline: var(--s1); }
  /* Quick actions like a contact card: three white tiles, icon in a tinted circle, label under it. */
  .quick { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--s2); }
  .qa {
    min-height: 96px; padding: var(--s3) var(--s1); border-radius: var(--r-lg);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s2);
    background: var(--surface); border: 1px solid var(--hairline); box-shadow: var(--shadow-1);
    font-weight: 600; font-size: var(--t-small); color: var(--ink);
    transition: transform var(--d-fast) var(--ease-out);
  }
  .qa:active:not(:disabled) { transform: scale(0.97); }
  .qa:disabled { opacity: 0.45; }
  .qi { width: 44px; height: 44px; border-radius: var(--r-full); display: grid; place-items: center; }
  .t-green { background: var(--tint-green); }
  .t-blue { background: var(--tint-blue); }
  .wa { color: var(--brand-whatsapp); }
</style>

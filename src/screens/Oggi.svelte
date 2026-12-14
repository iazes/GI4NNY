<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { formatDayLong, formatTime } from '../lib/format/date';
  import { mapsHref, telHref, whatsappHref } from '../lib/native/intents';
  import {
    certificazioniDaRichiedere, clienteById, daFare, eventiDelGiorno, live, lavoriProntiSenzaData, nomeCliente, preventiviInAttesa,
  } from '../lib/store/queries';
  import { store } from '../lib/store/store.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import IconButton from '../ui/IconButton.svelte';
  import Row from '../ui/Row.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const now = new Date();
  const d = $derived(store.dati);
  const appuntamenti = $derived(eventiDelGiorno(d, now));
  const todo = $derived(daFare(d, now));
  const attesa = $derived(preventiviInAttesa(d, now));
  const pronti = $derived(lavoriProntiSenzaData(d));
  const certs = $derived(certificazioniDaRichiedere(d));
  const sistemare = $derived(live(d.daSistemare));
  const nothing = $derived(
    !appuntamenti.length && !todo.length && !attesa.length && !pronti.length && !certs.length && !sistemare.length,
  );
  const phone = (clienteId?: string) => clienteById(d, clienteId)?.telefoni[0];
</script>

<TopBar title={formatDayLong(now)} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if nothing}
        <EmptyState icon="sun" title={it.oggi.emptyTitle} body={it.oggi.emptyBody} />
      {/if}

      {#if appuntamenti.length}
        <section class="section">
          <h2>{it.oggi.appointments}</h2>
          <Card flush>
            {#each appuntamenti as e (e.id)}
              <Row title={e.titolo} subtitle={[nomeCliente(d, e.clienteId), e.indirizzo].filter(Boolean).join(' · ')}>
                {#snippet trailing()}
                  <span class="time num">{formatTime(new Date(e.inizio))}</span>
                  {#if e.indirizzo}<IconButton icon="navigation" label={it.clienti.navigate} onclick={() => (location.href = mapsHref(e.indirizzo!))} />{/if}
                {/snippet}
              </Row>
            {/each}
          </Card>
        </section>
      {/if}

      {#if todo.length}
        <section class="section">
          <h2>{it.oggi.todo}</h2>
          <Card flush>
            {#each todo as { evento, inRitardo } (evento.id)}
              <Row title={evento.titolo} icon={inRitardo ? 'clock' : 'list-checks'} danger={inRitardo} subtitle={inRitardo ? it.oggi.late : undefined} />
            {/each}
          </Card>
        </section>
      {/if}

      {#if attesa.length}
        <section class="section">
          <h2>{it.oggi.waitingQuotes}</h2>
          <Card flush>
            {#each attesa as { prev, giorni } (prev.id)}
              <Row title={nomeCliente(d, prev.clienteId)} subtitle="{it.preventivo.number(prev.numero)} · {it.oggi.daysWaiting(giorni)}" href="#/preventivi/{prev.id}">
                {#snippet trailing()}
                  {@const tel = phone(prev.clienteId)}
                  {#if tel}
                    <IconButton icon="phone" label={it.clienti.call} onclick={() => (location.href = telHref(tel))} />
                    <IconButton icon="whatsapp" brand label={it.clienti.whatsapp} onclick={() => (location.href = whatsappHref(tel))} />
                  {/if}
                {/snippet}
              </Row>
            {/each}
          </Card>
        </section>
      {/if}

      {#if pronti.length}
        <section class="section">
          <h2>{it.oggi.readyJobs}</h2>
          <Card flush>
            {#each pronti as l (l.id)}
              <Row title={l.titolo} subtitle={nomeCliente(d, l.clienteId)} icon="truck" href="#/lavori/{l.id}" chevron />
            {/each}
          </Card>
        </section>
      {/if}

      {#if certs.length}
        <section class="section">
          <h2>{it.oggi.docsToFind}</h2>
          <Card flush>
            <Row title={it.oggi.certsToAsk(certs.length)} icon="stamp" href="#/certificazioni" chevron />
          </Card>
        </section>
      {/if}

      {#if sistemare.length}
        <section class="section">
          <h2>{it.oggi.toFix}</h2>
          <Card flush>
            <Row title={it.oggi.fixCount(sistemare.length)} icon="triangle-exclamation-point" href="#/da-sistemare" chevron />
          </Card>
        </section>
      {/if}
    </StateGate>
  </div>
</div>

<style>
  .time { font-size: var(--t-title); font-weight: 700; }
</style>

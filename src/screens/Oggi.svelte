<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { config } from '../lib/config/config.svelte';
  import { formatDayLong, formatTime } from '../lib/format/date';
  import { mapsHref, telHref, whatsappHref } from '../lib/native/intents';
  import {
    certificazioniDaRichiedere, clienteById, daFare, eventiDelGiorno, live, lavoriProntiSenzaData, nomeCliente, preventiviInAttesa,
  } from '../lib/store/queries';
  import { riepilogo } from '../lib/calc/conti';
  import { formatCents } from '../lib/format/money';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Icon from '../ui/Icon.svelte';
  import IconButton from '../ui/IconButton.svelte';
  import type { LucideName } from '../ui/icons';
  import Row, { type Tone } from '../ui/Row.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const now = new Date();
  const d = $derived(store.dati);
  const appuntamenti = $derived(eventiDelGiorno(d, now));
  const todo = $derived(daFare(d, now));
  const late = $derived(todo.filter((t) => t.inRitardo).length);
  const attesa = $derived(preventiviInAttesa(d, now));
  const pronti = $derived(lavoriProntiSenzaData(d));
  const certs = $derived(certificazioniDaRichiedere(d));
  const sistemare = $derived(live(d.daSistemare));
  const nothing = $derived(
    !appuntamenti.length && !todo.length && !attesa.length && !pronti.length && !certs.length && !sistemare.length,
  );
  const phone = (clienteId?: string) => clienteById(d, clienteId)?.telefoni[0];
  const go = (url: string) => (location.href = url);

  type Tile = { label: string; icon: LucideName; tone: Tone; n: number; sub: string; alert?: boolean; href: string };
  const tiles = $derived<Tile[]>([
    {
      label: it.oggi.tileAppointments, icon: 'calendar-days', tone: 'blue', n: appuntamenti.length, href: '#/agenda',
      sub: appuntamenti.length ? it.oggi.firstAt(formatTime(new Date(appuntamenti[0]!.inizio))) : it.oggi.noneToday,
    },
    { label: it.oggi.tileTodo, icon: 'list-checks', tone: 'peach', n: todo.length, href: '#/agenda', sub: late ? it.oggi.lateCount(late) : it.oggi.allOnTime, alert: late > 0 },
    {
      label: it.oggi.tileQuotes, icon: 'receipt-euro', tone: 'lilac', n: attesa.length, href: '#/lavori?v=preventivi',
      sub: attesa.length ? it.oggi.oldest(attesa[0]!.giorni) : it.oggi.noneWaiting,
    },
    { label: it.oggi.tileReady, icon: 'truck', tone: 'green', n: pronti.length, href: '#/lavori', sub: pronti.length ? it.oggi.withoutDate : it.oggi.allPlanned },
  ]);
  const user = $derived(config.value.user.callMe || config.value.user.name);
  const mese = $derived(riepilogo(d.movimenti, 'mese', now));
  // Things to bring for today's appointments and today's fitting (SPEC §4.5).
  const today = now.toDateString();
  const bring = $derived.by(() => {
    const ids = new Set(appuntamenti.map((e) => e.clienteId).filter(Boolean));
    return live(d.lavori)
      .filter((l) => l.stato !== 'completato' && (ids.has(l.clienteId) || (l.dataPosa && new Date(l.dataPosa).toDateString() === today)))
      .flatMap((l) => (l.daPortare ?? []).filter((x) => !x.fatto).map((x) => ({ ...x, lavoro: l })));
  });
</script>

<TopBar title={formatDayLong(now)} eyebrow={it.oggi.greeting(user)}>
  {#snippet action()}
    <IconButton icon="settings" label={it.common.settings} variant="filled" onclick={() => router.go('/impostazioni')} />
  {/snippet}
</TopBar>
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if nothing}
        <EmptyState icon="sun" title={it.oggi.emptyTitle} body={it.oggi.emptyBody} />
      {:else}
        <section class="tiles" aria-label={it.oggi.summary}>
          {#each tiles as t (t.label)}
            <a class="tile" href={t.href}>
              <span class="tile-head">
                <span class="dot t-{t.tone}"><Icon name={t.icon} size={20} /></span>
                <span class="big num">{t.n}</span>
              </span>
              <span class="tile-label">{t.label}</span>
              <span class="tile-sub" class:alert={t.alert}>{t.sub}</span>
            </a>
          {/each}
        </section>
      {/if}

      {#if bring.length}
        <section class="section">
          <h2>{it.oggi.bringTitle}</h2>
          <Card flush>
            {#each bring as b (b.id)}
              <Row title={b.testo} subtitle={b.lavoro.titolo} icon="backpack" tone="amber" href="#/lavori/{b.lavoro.id}" chevron />
            {/each}
          </Card>
        </section>
      {/if}

      {#if appuntamenti.length}
        <section class="section">
          <h2>{it.oggi.appointments}</h2>
          <Card flush>
            {#each appuntamenti as e (e.id)}
              <Row title={e.titolo} subtitle={[nomeCliente(d, e.clienteId), e.indirizzo].filter(Boolean).join(' · ')}>
                {#snippet trailing()}
                  <span class="time num">{formatTime(new Date(e.inizio))}</span>
                  {#if e.indirizzo}<IconButton icon="navigation" label={it.clienti.navigate} onclick={() => go(mapsHref(e.indirizzo!))} />{/if}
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
              <Row title={evento.titolo} icon={inRitardo ? 'clock' : 'list-checks'} tone="peach" danger={inRitardo} subtitle={inRitardo ? it.oggi.late : undefined} />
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
                    <IconButton icon="phone" label={it.clienti.call} onclick={() => go(telHref(tel))} />
                    <IconButton icon="whatsapp" brand label={it.clienti.whatsapp} onclick={() => go(whatsappHref(tel))} />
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
              <Row title={l.titolo} subtitle={nomeCliente(d, l.clienteId)} icon="truck" tone="green" href="#/lavori/{l.id}" chevron />
            {/each}
          </Card>
        </section>
      {/if}

      {#if certs.length || sistemare.length}
        <section class="section">
          <h2>{it.oggi.toFix}</h2>
          <Card flush>
            {#if certs.length}<Row title={it.oggi.certsToAsk(certs.length)} icon="stamp" tone="blue" href="#/certificazioni" chevron />{/if}
            {#if sistemare.length}<Row title={it.oggi.fixCount(sistemare.length)} icon="triangle-exclamation-point" tone="amber" href="#/da-sistemare" chevron />{/if}
          </Card>
        </section>
      {/if}
      <section class="section">
        <h2>{it.oggi.tools}</h2>
        <Card flush>
          <Row title={it.oggi.glassTool} subtitle={it.oggi.glassToolSub} icon="calculator" tone="blue" href="#/vetri" chevron />
          <Row title={it.oggi.ledgerTool} subtitle={it.oggi.ledgerToolSub(formatCents(mese.saldoCents))} icon="wallet" tone="green" href="#/conti" chevron />
        </Card>
      </section>
    </StateGate>
  </div>
</div>

<style>
  .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s3); }
  .tile {
    display: flex;
    flex-direction: column;
    gap: var(--s1);
    min-height: 140px;
    padding: var(--s4);
    border-radius: var(--r-lg);
    background: var(--surface);
    border: 1px solid var(--hairline);
    box-shadow: var(--shadow-1);
    color: var(--ink);
    text-decoration: none;
    transition: transform var(--d-fast) var(--ease-out);
  }
  .tile:active { transform: scale(0.98); }
  .tile-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--s2); min-width: 0; margin-bottom: var(--s2); }
  .dot { flex: none; width: 40px; height: 40px; border-radius: var(--r-full); display: inline-grid; place-items: center; }
  .t-blue { background: var(--tint-blue); }
  .t-peach { background: var(--tint-peach); }
  .t-lilac { background: var(--tint-lilac); }
  .t-green { background: var(--tint-green); }
  .tile-label { font-size: var(--t-body); font-weight: 700; margin-top: auto; overflow-wrap: anywhere; line-height: 1.2; }
  /* The signature: big, calm numbers (regular weight, not light: HIG typography). */
  .big { font-size: var(--t-hero); font-weight: 500; line-height: 0.9; letter-spacing: -0.03em; }
  .tile-sub { font-size: var(--t-small); color: var(--ink-2); line-height: 1.25; }
  .tile-sub.alert { color: var(--danger); font-weight: 600; }
  .time { font-size: var(--t-title); font-weight: 600; letter-spacing: -0.01em; padding-right: var(--s1); }
</style>

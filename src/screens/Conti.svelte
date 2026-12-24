<script lang="ts">
  // Income and expenses (SPEC §4.12): totals for the period, purchases waiting for their invoice,
  // categories, and the list. Entries are made by voice; this screen reads.
  import { it } from '../lib/i18n/it';
  import { assistantUi } from '../lib/assistant-ui.svelte';
  import { csv, daIncassare, elenco, inAttesaFattura, riepilogo, type Periodo } from '../lib/calc/conti';
  import { shareTextFile } from '../lib/native/share-file';
  import { snack } from '../ui/snack.svelte';
  import MovimentoSheet from './parts/MovimentoSheet.svelte';
  import { config } from '../lib/config/config.svelte';
  import { formatDayShort } from '../lib/format/date';
  import { formatCents } from '../lib/format/money';
  import { clienteById } from '../lib/store/queries';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import type { Movimento } from '../lib/store/models';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Row from '../ui/Row.svelte';
  import Chip from '../ui/Chip.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const now = new Date();
  const q = router.route.query.get('p');
  let periodo = $state<Periodo>(q === 'oggi' || q === 'settimana' || q === 'anno' ? q : 'mese');
  const d = $derived(store.dati);
  const r = $derived(riepilogo(d.movimenti, periodo, now));
  const list = $derived(elenco(d.movimenti, periodo, now));
  const waiting = $derived(inAttesaFattura(d.movimenti));
  const name = $derived(config.value.assistant.spokenName || config.value.assistant.displayName);
  const empty = $derived(!list.length && !waiting.length);

  const title = (m: Movimento) => m.descrizione || clienteById(d, m.clienteId)?.nome || m.fornitore || m.voce;
  const sub = (m: Movimento) =>
    [m.voce, formatDayShort(new Date(m.data)), m.tipo === 'uscita' ? m.fornitore : clienteById(d, m.clienteId)?.nome].filter(Boolean).join(' · ');
  const collect = $derived(daIncassare(d));
  let editing = $state<Movimento | undefined>(undefined);
  let sheetOpen = $state(false);
  const edit = (m?: Movimento) => {
    editing = m;
    sheetOpen = true;
  };

  async function exportMonth() {
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const month = now.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
    await shareTextFile(it.conti.exportFile(ym), csv(d, 'mese', now, [...it.conti.exportHead]), 'text/csv', it.conti.exportTitle(month));
    snack.show(it.conti.exported);
  }
  const doc = (m: Movimento) => (m.documento?.numero ? `${it.conti.docLabel[m.documento.tipo]} ${m.documento.numero}` : '');
</script>

<TopBar title={it.conti.title} eyebrow={it.conti.eyebrow} onback={() => router.back() || router.replace('/oggi')} />
<div class="scroll">
  <div class="page">
    <StateGate>
      <!-- Chips, not a segmented control: "Settimana" does not fit a quarter of the width at 18px. -->
      <div class="periods" role="radiogroup" aria-label={it.conti.period}>
        {#each ['oggi', 'settimana', 'mese', 'anno'] as const as p (p)}
          <Chip role="radio" selected={periodo === p} onclick={() => (periodo = p)}>{it.conti.periods[p]}</Chip>
        {/each}
      </div>

      {#if empty}
        <EmptyState icon="wallet" title={it.conti.emptyTitle} body={it.conti.emptyBody(name)} />
      {:else}
        <section class="tiles" aria-label={it.conti.title}>
          <div class="tile">
            <span class="tile-label">{it.conti.in}</span>
            <span class="mid num">{formatCents(r.entrateCents)}</span>
          </div>
          <div class="tile">
            <span class="tile-label">{it.conti.out}</span>
            <span class="mid num">{formatCents(r.usciteCents)}</span>
          </div>
          <div class="tile wide" class:minus={r.saldoCents < 0}>
            <span class="tile-label">{r.saldoCents < 0 ? it.conti.minus : it.conti.rest}</span>
            <span class="big num">{formatCents(Math.abs(r.saldoCents))}</span>
          </div>
        </section>

        {#if waiting.length}
          <section class="section">
            <h2>{it.conti.waiting}</h2>
            <Card flush>
              {#each waiting as m (m.id)}
                <Row title={title(m)} subtitle={it.conti.waitingRow(m.fornitore ?? '', doc(m))} icon="hourglass" tone="amber" onclick={() => edit(m)} chevron />
              {/each}
            </Card>
          </section>
        {/if}

        {#if collect.length}
          <section class="section">
            <h2>{it.conti.toCollect}</h2>
            <Card flush>
              {#each collect as c (c.preventivoId)}
                <Row
                  title={clienteById(d, c.clienteId)?.nome ?? c.numero}
                  subtitle={it.conti.toCollectRow(c.numero, formatCents(c.incassatoCents))}
                  icon="receipt-euro"
                  tone="lilac"
                  href="#/preventivi/{c.preventivoId}"
                >
                  {#snippet trailing()}<span class="amount num">{formatCents(c.restaCents)}</span>{/snippet}
                </Row>
              {/each}
            </Card>
          </section>
        {/if}

        {#if r.entrate.length || r.uscite.length}
          <section class="section">
            <h2>{it.conti.byCategory}</h2>
            <Card flush>
              {#each r.entrate as v (`e${v.voce}`)}
                <Row title={v.voce} subtitle={it.conti.entrata} icon="arrow-down-left" tone="green">
                  {#snippet trailing()}<span class="amount num">{formatCents(v.cents)}</span>{/snippet}
                </Row>
              {/each}
              {#each r.uscite as v (`u${v.voce}`)}
                <Row title={v.voce} subtitle={it.conti.uscita} icon="arrow-up-right" tone="peach">
                  {#snippet trailing()}<span class="amount num">{formatCents(v.cents)}</span>{/snippet}
                </Row>
              {/each}
            </Card>
          </section>
        {/if}

        {#if list.length}
          <section class="section">
            <h2>{it.conti.list}</h2>
            <Card flush>
              {#each list as m (m.id)}
                <Row title={title(m)} subtitle={sub(m)} icon={m.tipo === 'entrata' ? 'arrow-down-left' : 'arrow-up-right'} tone={m.tipo === 'entrata' ? 'green' : 'peach'} onclick={() => edit(m)}>
                  {#snippet trailing()}
                    <span class="amount num" class:pos={m.tipo === 'entrata'}>
                      {m.importoCents === undefined ? it.conti.noAmount : `${m.tipo === 'entrata' ? '+' : '−'} ${formatCents(m.importoCents)}`}
                    </span>
                  {/snippet}
                </Row>
              {/each}
            </Card>
          </section>
        {/if}
      {/if}

      <BigButton icon="mic" onclick={() => assistantUi.show()}>{it.conti.add}</BigButton>
      <BigButton variant="secondary" icon="pencil" onclick={() => edit()}>{it.conti.byHand}</BigButton>
      {#if !empty}<BigButton variant="text" icon="share-2" onclick={() => void exportMonth()}>{it.conti.export}</BigButton>{/if}
      <p class="note">{it.conti.note}</p>
    </StateGate>
  </div>
</div>
<MovimentoSheet open={sheetOpen} movimento={editing} onclose={() => (sheetOpen = false)} />

<style>
  .periods { display: flex; flex-wrap: wrap; gap: var(--s2); }
  .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s3); }
  .tile {
    display: flex; flex-direction: column; gap: var(--s1);
    padding: var(--s4); border-radius: var(--r-lg);
    background: var(--surface); border: 1px solid var(--hairline); box-shadow: var(--shadow-1);
    min-width: 0;
  }
  .tile.wide { grid-column: 1 / -1; background: var(--tint-green); border-color: transparent; }
  .tile.wide.minus { background: var(--tint-red); }
  .tile-label { font-size: var(--t-small); font-weight: 700; color: var(--ink-2); }
  .big { font-size: var(--t-hero); font-weight: 500; line-height: 1; letter-spacing: -0.03em; overflow-wrap: anywhere; }
  .mid { font-size: var(--t-title); font-weight: 600; overflow-wrap: anywhere; }
  .amount { font-weight: 600; white-space: nowrap; padding-right: var(--s1); }
  .amount.pos { color: var(--ok); }
  .note { font-size: var(--t-small); color: var(--ink-2); padding-inline: var(--s1); }
</style>

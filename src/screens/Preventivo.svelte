<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { formatCents } from '../lib/format/money';
  import { clienteById, live, totali } from '../lib/store/queries';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import StatusChip from '../ui/StatusChip.svelte';
  import TopBar from '../ui/TopBar.svelte';
  import { preventivoLook } from '../ui/status';

  const d = $derived(store.dati);
  const p = $derived(live(d.preventivi).find((x) => x.id === router.route.params[0]));
  const cliente = $derived(clienteById(d, p?.clienteId));
  const t = $derived(p ? totali(p) : null);
  const vatPct = $derived(p ? `${p.ivaBp / 100}%` : '');
</script>

<TopBar title={p ? it.preventivo.number(p.numero) : it.preventivo.title} onback={() => router.back() || router.replace('/lavori?v=preventivi')} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !p || !t}
        <EmptyState icon="receipt-euro" title={it.preventivo.notFound} />
      {:else}
        <div class="head">
          <StatusChip label={it.preventivo.states[p.stato]} icon={preventivoLook[p.stato].icon} tone={preventivoLook[p.stato].tone} />
          {#if cliente}<a class="client" href="#/clienti/{cliente.id}">{cliente.nome}</a>{/if}
        </div>

        <section class="section">
          <h2>{it.preventivo.items}</h2>
          <Card flush>
            {#each p.voci as v (v.id)}
              <div class="line">
                <span class="desc">{v.descrizione}</span>
                <span class="qty num">{it.preventivo.quantity(v.quantita)} {formatCents(v.prezzoUnitarioCents)}</span>
                <span class="amt num">{formatCents(Math.round(v.quantita * v.prezzoUnitarioCents))}</span>
              </div>
            {:else}
              <p class="none muted">{it.preventivo.noItems}</p>
            {/each}
          </Card>
        </section>

        <Card>
          <dl class="tot">
            <div><dt>{it.preventivo.labor}</dt><dd class="num">{formatCents(t.manodopera)}</dd></div>
            {#if t.sconto}<div><dt>{it.preventivo.discount}</dt><dd class="num">−{formatCents(t.sconto)}</dd></div>{/if}
            <div><dt>{it.preventivo.taxable}</dt><dd class="num">{formatCents(t.imponibile)}</dd></div>
            <div><dt>{it.preventivo.vat(vatPct)}</dt><dd class="num">{formatCents(t.iva)}</dd></div>
            <div class="grand"><dt>{it.preventivo.total}</dt><dd class="num">{formatCents(t.totale)}</dd></div>
          </dl>
        </Card>

        <div class="actions">
          <BigButton icon="file-text">{it.preventivo.makePdf}</BigButton>
          <BigButton variant="secondary" icon="whatsapp" brandIcon>{it.preventivo.sendWhatsapp}</BigButton>
          <BigButton variant="secondary" icon="repeat">{it.preventivo.changeState}</BigButton>
        </div>
      {/if}
    </StateGate>
  </div>
</div>

<style>
  .head { display: flex; flex-direction: column; align-items: flex-start; gap: var(--s2); }
  .client { font-size: var(--t-title); font-weight: 700; text-underline-offset: 4px; overflow-wrap: anywhere; }
  .line { display: grid; grid-template-columns: 1fr auto; gap: 2px var(--s3); padding: var(--s3) var(--s4); border-bottom: 1px solid var(--line-soft); background: var(--surface); }
  .line:last-child { border-bottom: 0; }
  .desc { grid-column: 1 / -1; overflow-wrap: anywhere; }
  .qty { color: var(--ink-2); font-size: var(--t-small); }
  .amt { font-weight: 700; text-align: right; }
  .none { padding: var(--s4); background: var(--surface); }
  .tot { margin: 0; display: flex; flex-direction: column; gap: var(--s2); }
  .tot div { display: flex; justify-content: space-between; gap: var(--s3); align-items: baseline; }
  dt { color: var(--ink-2); }
  dd { margin: 0; text-align: right; }
  .grand { border-top: 2px solid var(--line); padding-top: var(--s3); }
  .grand dt { color: var(--ink); font-weight: 600; }
  .grand dd { font-size: var(--t-display); font-weight: 700; line-height: 1.15; }
  .actions { display: flex; flex-direction: column; gap: var(--s2); }
</style>

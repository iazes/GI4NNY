<script lang="ts">
  // The quote (SPEC §4.4): rows priced per m² from the measure sheet, surcharges and fixed items with a tap,
  // prices still to be asked typed by hand, VAT and discount, then PDF on WhatsApp. Saved on every change.
  import { it } from '../lib/i18n/it';
  import { toLocalIso } from '../lib/assistant/when';
  import { config } from '../lib/config/config.svelte';
  import { formatNumeric } from '../lib/format/date';
  import { formatCents, parseCents } from '../lib/format/money';
  import { shareBinaryFile } from '../lib/native/share-file';
  import { aggiungiFissa, cambiaVoce, duplica, lavoroDa, ricalcola, togliVoce } from '../lib/quote/quote';
  import { clienteById, live, totali } from '../lib/store/queries';
  import type { Preventivo, StatoPreventivo, Voce } from '../lib/store/models';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import Chip from '../ui/Chip.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Field from '../ui/Field.svelte';
  import IconButton from '../ui/IconButton.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import StatusChip from '../ui/StatusChip.svelte';
  import TopBar from '../ui/TopBar.svelte';
  import { snack } from '../ui/snack.svelte';
  import { preventivoLook } from '../ui/status';

  const d = $derived(store.dati);
  const cfg = $derived(config.value);
  const p = $derived(live(d.preventivi).find((x) => x.id === router.route.params[0]));
  const cliente = $derived(clienteById(d, p?.clienteId));
  const t = $derived(p ? totali(p) : null);
  const editable = $derived(p?.stato === 'da_preparare' || p?.stato === 'inviato');
  const problems = $derived(p ? ricalcola(p, cfg).problems : []);
  let busy = $state(false);

  /** Saves a changed quote, working the per-m² rows out again. */
  function save(next: Preventivo) {
    const stamp = toLocalIso(new Date());
    const { preventivo } = ricalcola({ ...next, updatedAt: stamp }, cfg);
    store.commit({ ...store.dati, preventivi: store.dati.preventivi.map((x) => (x.id === preventivo.id ? preventivo : x)) });
  }

  const qty = (v: Voce, delta: number) => p && save(cambiaVoce(p, v.id, (x) => ({ ...x, quantita: Math.max(1, x.quantita + delta) })));
  const setTipo = (v: Voce, tipo: string) =>
    p && save(cambiaVoce(p, v.id, (x) => (x.calcolo?.kind === 'mq' ? { ...x, calcolo: { ...x.calcolo, tipo } } : x)));
  const toggleExtra = (v: Voce, id: string) =>
    p &&
    save(
      cambiaVoce(p, v.id, (x) =>
        x.calcolo?.kind === 'mq'
          ? { ...x, calcolo: { ...x.calcolo, sovrapprezzi: x.calcolo.sovrapprezzi.includes(id) ? x.calcolo.sovrapprezzi.filter((s) => s !== id) : [...x.calcolo.sovrapprezzi, id] } }
          : x,
      ),
    );

  // Hand-written price of one row: the row stops being worked out from m².
  let priceEdit = $state<{ id: string; text: string } | null>(null);
  function savePrice() {
    if (!p || !priceEdit) return;
    const cents = parseCents(priceEdit.text);
    if (cents === null) return snack.show(it.preventivo.badPrice);
    const id = priceEdit.id;
    priceEdit = null;
    save(cambiaVoce(p, id, (x) => ({ ...x, prezzoUnitarioCents: cents, calcolo: undefined })));
  }

  // Fixed items (cassonetto, motore…)
  let adding = $state<{ id: string; nome: string; qty: string; price: string; needsPrice: boolean } | null>(null);
  const windows = $derived(p ? p.voci.filter((v) => v.calcolo?.kind === 'mq').reduce((s, v) => s + v.quantita, 0) : 0);
  function startAdd(id: string) {
    const f = cfg.pricing.vociFisse.find((x) => x.id === id)!;
    adding = { id, nome: f.nome, qty: String(windows || 1), price: '', needsPrice: f.cents === null };
  }
  function confirmAdd() {
    if (!p || !adding) return;
    const q = Number(adding.qty);
    if (!Number.isInteger(q) || q < 1) return snack.show(it.preventivo.badQty);
    const price = adding.needsPrice ? parseCents(adding.price) : undefined;
    if (adding.needsPrice && price === null) return snack.show(it.preventivo.badPrice);
    const r = aggiungiFissa(p, adding.id, q, cfg, price ?? undefined);
    if ('problema' in r) return snack.show(it.preventivo.badPrice);
    adding = null;
    save(r);
  }

  let sconto = $state('');
  $effect(() => {
    sconto = p?.scontoCents ? formatCents(p.scontoCents).replace(/^€\s/, '') : '';
  });
  function saveSconto() {
    if (!p) return;
    const cents = sconto.trim() ? parseCents(sconto) : 0;
    if (cents === null) return snack.show(it.preventivo.badPrice);
    save({ ...p, scontoCents: cents });
  }

  function setStato(stato: StatoPreventivo) {
    if (!p) return;
    const stamp = toLocalIso(new Date());
    save({ ...p, stato, inviatoIl: stato === 'inviato' ? (p.inviatoIl ?? stamp) : p.inviatoIl });
    if (stato === 'accettato') snack.show(it.preventivo.accepted, { label: it.preventivo.makeJob, run: makeJob });
  }

  function makeJob() {
    if (!p) return;
    const existing = live(store.dati.lavori).find((l) => l.preventivoId === p.id);
    if (existing) return router.go(`/lavori/${existing.id}`);
    const stamp = toLocalIso(new Date());
    const l = lavoroDa(p, store.dati, stamp, it.preventivo.jobTitle(cliente?.nome ?? p.numero));
    store.commit({ ...store.dati, lavori: [...store.dati.lavori, l] });
    router.go(`/lavori/${l.id}`);
  }

  function copy() {
    if (!p) return;
    const now = new Date();
    const c = duplica(p, store.dati, cfg, now, toLocalIso(now));
    store.commit({ ...store.dati, preventivi: [...store.dati.preventivi, c] });
    router.go(`/preventivi/${c.id}`);
  }

  async function sendPdf() {
    if (!p || problems.length) return;
    busy = true;
    try {
      const { quotePdf } = await import('../lib/pdf/pdf-quote');
      const now = new Date();
      const valid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + cfg.quotes.validityDays);
      const bytes = await quotePdf({
        preventivo: p, cliente, business: cfg.business, footerNote: cfg.quotes.footerNote,
        dateText: formatNumeric(now), validText: formatNumeric(valid), labels: it.preventivo.pdf,
      });
      await shareBinaryFile(it.preventivo.pdfFile(p.numero), bytes, 'application/pdf', it.preventivo.number(p.numero));
      if (p.stato === 'da_preparare') setStato('inviato');
      snack.show(it.preventivo.sent);
    } catch {
      snack.show(it.preventivo.pdfError);
    } finally {
      busy = false;
    }
  }
  const vatLabel = (bp: number) => `${bp / 100}%`;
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
          {#each p.voci as v (v.id)}
            <Card>
              <div class="row-head">
                <p class="desc">{v.descrizione}</p>
                {#if editable}<IconButton icon="trash" label={it.preventivo.removeItem} onclick={() => save(togliVoce(p, v.id))} />{/if}
              </div>
              <div class="row-nums">
                {#if editable}
                  <div class="stepper" role="group" aria-label={it.preventivo.qtyLabel}>
                    <IconButton icon="minus" label={it.preventivo.less} onclick={() => qty(v, -1)} />
                    <span class="q num">{v.quantita}</span>
                    <IconButton icon="plus" label={it.preventivo.more} onclick={() => qty(v, 1)} />
                  </div>
                {:else}
                  <span class="q num">{it.preventivo.quantity(v.quantita)}</span>
                {/if}
                {#if priceEdit?.id === v.id}
                  <div class="price-edit">
                    <Field label={it.preventivo.unitPrice} inputmode="decimal" bind:value={priceEdit.text} onenter={savePrice} />
                    <IconButton icon="check" label={it.common.save} variant="ink" onclick={savePrice} />
                  </div>
                {:else}
                  <button class="price num" disabled={!editable} onclick={() => (priceEdit = { id: v.id, text: '' })} aria-label={it.preventivo.editPrice(formatCents(v.prezzoUnitarioCents))}>
                    {formatCents(v.prezzoUnitarioCents)}
                  </button>
                {/if}
                <span class="amt num">{formatCents(Math.round(v.quantita * v.prezzoUnitarioCents))}</span>
              </div>
              {#if editable && v.calcolo?.kind === 'mq'}
                {@const c = v.calcolo}
                {#if cfg.pricing.prezziMq.length > 1}
                  <div class="chips">
                    {#each cfg.pricing.prezziMq as tp (tp.id)}<Chip role="radio" selected={c.tipo === tp.id} onclick={() => setTipo(v, tp.id)}>{tp.nome}</Chip>{/each}
                  </div>
                {/if}
                {#if cfg.pricing.sovrapprezzi.length}
                  <div class="chips">
                    {#each cfg.pricing.sovrapprezzi as s (s.id)}
                      <Chip selected={c.sovrapprezzi.includes(s.id)} icon={c.sovrapprezzi.includes(s.id) ? 'check' : 'plus'} onclick={() => toggleExtra(v, s.id)}>{s.nome}</Chip>
                    {/each}
                  </div>
                {/if}
              {/if}
            </Card>
          {:else}
            <Card><p class="muted">{it.preventivo.noItems}</p></Card>
          {/each}
          {#each problems as pr (pr.id)}
            <p class="warn" role="alert">{'nome' in pr ? it.preventivo.missingPrice(pr.nome) : it.preventivo.missingType(pr.id)}</p>
          {/each}
        </section>

        {#if editable}
          <section class="section">
            <h2>{it.preventivo.add}</h2>
            <div class="chips">
              {#each cfg.pricing.vociFisse as f (f.id)}<Chip icon="plus" onclick={() => startAdd(f.id)}>{f.nome}</Chip>{/each}
            </div>
            {#if adding}
              <Card>
                <p class="desc">{adding.nome}</p>
                <div class="two">
                  <Field label={it.preventivo.qtyLabel} inputmode="numeric" bind:value={adding.qty} />
                  {#if adding.needsPrice}<Field label={it.preventivo.unitPrice} inputmode="decimal" bind:value={adding.price} />{/if}
                </div>
                <BigButton icon="plus" onclick={confirmAdd}>{it.preventivo.addThis}</BigButton>
              </Card>
            {/if}
          </section>

          <section class="section">
            <h2>{it.preventivo.vatAndDiscount}</h2>
            <Card>
              <div class="chips" role="radiogroup" aria-label={it.preventivo.vatLabel}>
                {#each cfg.money.vatRatesBp as bp (bp)}
                  <Chip role="radio" selected={p.ivaBp === bp} onclick={() => save({ ...p, ivaBp: bp })}>{it.preventivo.vat(vatLabel(bp))}</Chip>
                {/each}
              </div>
              <Field label={it.preventivo.discountLabel} inputmode="decimal" bind:value={sconto} onenter={saveSconto} />
              {#if (sconto.trim() ? parseCents(sconto) : 0) !== p.scontoCents}
                <BigButton variant="secondary" icon="check" onclick={saveSconto}>{it.preventivo.applyDiscount}</BigButton>
              {/if}
            </Card>
          </section>
        {/if}

        <Card>
          <dl class="tot">
            {#if t.manodopera}<div><dt>{it.preventivo.labor}</dt><dd class="num">{formatCents(t.manodopera)}</dd></div>{/if}
            {#if t.sconto}<div><dt>{it.preventivo.discount}</dt><dd class="num">−{formatCents(t.sconto)}</dd></div>{/if}
            <div><dt>{it.preventivo.taxable}</dt><dd class="num">{formatCents(t.imponibile)}</dd></div>
            <div><dt>{it.preventivo.vat(vatLabel(p.ivaBp))}</dt><dd class="num">{formatCents(t.iva)}</dd></div>
            <div class="grand"><dt>{it.preventivo.total}</dt><dd class="num">{formatCents(t.totale)}</dd></div>
          </dl>
        </Card>

        <div class="actions">
          {#if p.stato === 'da_preparare' || p.stato === 'inviato'}
            <BigButton icon="whatsapp" brandIcon loading={busy} disabled={!p.voci.length || problems.length > 0} onclick={() => void sendPdf()}>
              {p.stato === 'inviato' ? it.preventivo.sendAgain : it.preventivo.sendWhatsapp}
            </BigButton>
          {/if}
          {#if p.stato === 'inviato'}
            <div class="two">
              <BigButton variant="secondary" icon="circle-check" onclick={() => setStato('accettato')}>{it.preventivo.markAccepted}</BigButton>
              <BigButton variant="secondary" icon="circle-x" onclick={() => setStato('rifiutato')}>{it.preventivo.markRefused}</BigButton>
            </div>
          {/if}
          {#if p.stato === 'accettato'}
            <BigButton icon="hammer" onclick={makeJob}>{it.preventivo.makeJob}</BigButton>
          {/if}
          <BigButton variant="text" icon="copy" onclick={copy}>{it.preventivo.duplicate}</BigButton>
        </div>
      {/if}
    </StateGate>
  </div>
</div>

<style>
  .head { display: flex; flex-direction: column; align-items: flex-start; gap: var(--s2); }
  .client { font-size: var(--t-title); font-weight: 700; text-underline-offset: 4px; overflow-wrap: anywhere; }
  .row-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--s2); }
  .desc { font-weight: 600; overflow-wrap: anywhere; }
  .row-nums { display: flex; align-items: center; gap: var(--s3); flex-wrap: wrap; margin-top: var(--s2); }
  .stepper { display: flex; align-items: center; gap: var(--s1); }
  .q { min-width: 2ch; text-align: center; font-size: var(--t-title); font-weight: 700; }
  .price {
    min-height: var(--tap); padding: 0 var(--s3); border-radius: var(--r-full);
    border: 1px solid var(--hairline); background: var(--surface-2, var(--surface)); color: var(--ink); font: inherit;
  }
  .price-edit { display: flex; align-items: flex-end; gap: var(--s2); flex: 1; min-width: 200px; }
  .amt { margin-left: auto; font-weight: 700; font-size: var(--t-title); }
  .chips { display: flex; flex-wrap: wrap; gap: var(--s2); margin-top: var(--s3); }
  .two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s2); }
  .warn { color: var(--danger); font-weight: 600; padding-inline: var(--s1); }
  .tot { margin: 0; display: flex; flex-direction: column; gap: var(--s2); }
  .tot div { display: flex; justify-content: space-between; gap: var(--s3); align-items: baseline; }
  dt { color: var(--ink-2); }
  dd { margin: 0; text-align: right; }
  .grand { border-top: 2px solid var(--line); padding-top: var(--s3); }
  .grand dt { color: var(--ink); font-weight: 600; }
  .grand dd { font-size: var(--t-display); font-weight: 700; line-height: 1.15; }
  .actions { display: flex; flex-direction: column; gap: var(--s2); }
</style>

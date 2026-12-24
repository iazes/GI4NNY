// Intents from the interview with the father (2026-12-19, SPEC §4.11–§4.12): glass sizes, expenses,
// income, invoices arriving after a DDT, the running totals, and things to bring to a job.
// Same rules as bot.ts: reading answers at once, writing returns a draft for the confirm card.
import { calcolaVetri } from '../calc/vetri';
import { inAttesaFattura, riepilogo, voceDa, type Periodo } from '../calc/conti';
import { formatRelativeDay } from '../format/date';
import { formatCents } from '../format/money';
import { formatSize, group } from '../format/measure';
import type { Cliente, Dati, Lavoro, Movimento, TipoDocMovimento } from '../store/models';
import { clienteById, live } from '../store/queries';
import type { Draft } from './actions';
import { findDims, leftover, openLabel, range, resolveClient, whichClient, type BotContext, type Field, type Hit, type Reply } from './bot';
import { euro, fieldLabel, say, words } from './phrases.it';
import { capitalize, findPhrase, fold, titleCase, type Token } from './text';
import { parseWhen, toLocalIso } from './when';

const EURO = new Set(['euro', 'eur', 'euri']);
const DOC_WORDS: Record<string, TipoDocMovimento> = {
  ddt: 'ddt', bolla: 'ddt', fattura: 'fattura', scontrino: 'scontrino', ricevuta: 'ricevuta',
};
const METHODS: Record<string, string> = { contanti: 'Contanti', bonifico: 'Bonifico', assegno: 'Assegno', carta: 'Carta', bancomat: 'Carta' };
const ARTICLES = new Set(['il', 'lo', 'la', 'l', 'i', 'gli', 'le', 'un', 'uno', 'una', 'del', 'della', 'dei', 'delle']);
const FROM = new Set(['da', 'dal', 'dalla', 'dallo', 'dai', 'dagli', 'dalle']);

/** "120 per 145" said aloud. */
const spokenSize = (w: number, h: number) => `${group(w)} per ${group(h)}`;

/** Money amount: a number next to "euro" first, else the first free number that is not a document number. */
function findAmount(tokens: Token[], used: Set<number>): { cents: number; at: number[] } | null {
  const free = (i: number) => !used.has(i) && tokens[i]?.num !== undefined;
  for (let i = 0; i < tokens.length; i++) {
    if (!free(i)) continue;
    if (EURO.has(tokens[i + 1]?.norm ?? '')) return { cents: Math.round(tokens[i]!.num! * 100), at: [i, i + 1] };
    if (EURO.has(tokens[i - 1]?.norm ?? '')) return { cents: Math.round(tokens[i]!.num! * 100), at: [i - 1, i] };
  }
  for (let i = 0; i < tokens.length; i++) {
    if (!free(i)) continue;
    const before = tokens[i - 1]?.norm ?? '';
    if (before in DOC_WORDS || before === 'numero' || before === 'n') continue;
    if (tokens[i]!.num! >= 1_000_000) continue; // a phone number, not money
    return { cents: Math.round(tokens[i]!.num! * 100), at: [i] };
  }
  return null;
}

/** "DDT 7731", "fattura numero 1188", "con la bolla". */
function findDoc(tokens: Token[], used: Set<number>): { tipo: TipoDocMovimento; numero?: string; at: number[] } | null {
  for (let i = 0; i < tokens.length; i++) {
    const tipo = DOC_WORDS[tokens[i]!.norm];
    if (!tipo) continue;
    const at = [i];
    let j = i + 1;
    if (tokens[j]?.norm === 'numero' || tokens[j]?.norm === 'n') at.push(j++);
    const n = tokens[j];
    if (n?.num !== undefined && !used.has(j) && !EURO.has(tokens[j + 1]?.norm ?? '')) {
      at.push(j);
      return { tipo, numero: n.raw, at };
    }
    return { tipo, at };
  }
  // "documento di trasporto"
  const m = findPhrase(tokens, 'documento di trasporto');
  return m ? { tipo: 'ddt', at: [...range(m.start, m.length)] } : null;
}

function findMethod(tokens: Token[], ctx: BotContext): { metodo: string; at: number } | null {
  for (let i = 0; i < tokens.length; i++) {
    const m = METHODS[tokens[i]!.norm];
    if (m && ctx.ledger.metodi.includes(m)) return { metodo: m, at: i };
  }
  return null;
}

/** The supplier named in the phrase, from the supplier list. */
function findSupplier(tokens: Token[], d: Dati): { nome: string; at: number[] } | null {
  for (const f of d.fornitori) {
    const m = findPhrase(tokens, fold(f.nome));
    if (m) return { nome: f.nome, at: [...range(m.start, m.length)] };
  }
  return null;
}

/** The job a new expense, payment or tool belongs to: the client's open job, newest first. */
export function openJob(d: Dati, clienteId: string): Lavoro | undefined {
  const all = live(d.lavori).filter((l) => l.clienteId === clienteId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return all.find((l) => l.stato !== 'completato') ?? all[0];
}

function dayOf(tokens: Token[], ctx: BotContext): { iso: string; at: number[]; label: string } {
  // Money is said after the fact: "ieri", "l'altro ieri" (parseWhen looks forward only).
  const back = tokens.findIndex((t) => t.norm === 'ieri' || t.norm === 'altroieri');
  if (back >= 0) {
    const two = tokens[back]!.norm === 'altroieri' || tokens[back - 1]?.norm === 'altro';
    const n = ctx.now;
    const d = new Date(n.getFullYear(), n.getMonth(), n.getDate() - (two ? 2 : 1), 12);
    const at = two && tokens[back - 1]?.norm === 'altro' ? [back - 1, back] : [back];
    return { iso: toLocalIso(d), at, label: capitalize(formatRelativeDay(d, n)) };
  }
  const w = parseWhen(tokens, ctx.now);
  if (w.day) {
    const d = new Date(w.day.getFullYear(), w.day.getMonth(), w.day.getDate(), 12);
    return { iso: toLocalIso(d), at: [...w.used], label: capitalize(formatRelativeDay(d, ctx.now)) };
  }
  return { iso: toLocalIso(ctx.now), at: [], label: capitalize(formatRelativeDay(ctx.now, ctx.now)) };
}

const wordsOf = (tokens: Token[], idx: number[]) => idx.map((i) => tokens[i]!.raw).join(' ');

// ── glass ────────────────────────────────────────────────────────────────────────────────────

export function glass(tokens: Token[], hit: Hit, ctx: BotContext): Reply {
  const dims = findDims(tokens, ctx.lengthInput);
  if (!dims) return { text: say.glassNoSize, understood: true, intent: 'vetri' };
  let ante = 1;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.norm === 'ante' || t.norm === 'anta') {
      const q = tokens[i - 1];
      if (q?.num !== undefined && Number.isInteger(q.num) && !dims.used.has(i - 1)) ante = q.num;
      else if (tokens[i + 1]?.norm === 'singola' || t.norm === 'anta') ante = 1;
    }
  }
  const profilo = ctx.glass.profili.find((p) => findPhrase(tokens, fold(p.nome))) ?? ctx.glass.profili[0]!;
  const r = calcolaVetri({ larghezzaMm: dims.w, altezzaMm: dims.h, ante, profilo }, ctx.glass);
  if ('error' in r) return { text: say.glassError[r.error], understood: true, intent: 'vetri' };
  let text = say.glass(spokenSize(r.vetro.larghezzaMm, r.vetro.altezzaMm), spokenSize(r.anta.larghezzaMm, r.anta.altezzaMm), r.ante);
  if (profilo.daVerificare) text += ` ${say.glassCheck}`;
  const step = (s: { label: string; formula: string; mm: number }) => ({ text: s.label, detail: `${s.formula} = ${group(s.mm)} mm` });
  const k = r.ante;
  return {
    text,
    understood: true,
    intent: 'vetri',
    items: [
      { text: `${words.glassOrder}: ${k} × ${formatSize(r.vetro.larghezzaMm, r.vetro.altezzaMm)}`, detail: `${profilo.nome} · ${words.sashes(k)}` },
      ...r.passiLarghezza.map(step),
      ...r.passiAltezza.map(step),
    ],
    open: { label: openLabel.glass, route: `/vetri?l=${dims.w}&h=${dims.h}&ante=${k}&p=${encodeURIComponent(profilo.id)}` },
  };
}

// ── money ────────────────────────────────────────────────────────────────────────────────────

function periodOf(tokens: Token[]): Periodo {
  const n = new Set(tokens.map((t) => t.norm));
  if (n.has('oggi')) return 'oggi';
  if (n.has('settimana')) return 'settimana';
  if (n.has('anno')) return 'anno';
  return 'mese';
}

function describeMov(m: Movimento, ctx: BotContext): string {
  const what = m.descrizione || m.voce;
  const who = m.fornitore ? ` da ${m.fornitore}` : '';
  const doc = m.documento?.numero ? `, ${words.docLabel[m.documento.tipo]} ${m.documento.numero}` : '';
  return `${what}${who}${doc}, ${formatRelativeDay(new Date(m.data), ctx.now)}`;
}

export function ledgerRead(tokens: Token[], ctx: BotContext): Reply {
  const norms = new Set(tokens.map((t) => t.norm));
  if (norms.has('fattura') || norms.has('fatture')) {
    const list = inAttesaFattura(ctx.dati.movimenti);
    return {
      text: list.length ? say.waitingSome(list.length, describeMov(list[0]!, ctx)) : say.waitingNone,
      understood: true,
      intent: 'conti',
      items: list.map((m) => ({ text: m.descrizione || m.voce, detail: describeMov(m, ctx), route: '/conti' })),
      open: { label: openLabel.ledger, route: '/conti' },
    };
  }
  const p = periodOf(tokens);
  const r = riepilogo(ctx.dati.movimenti, p, ctx.now);
  const period = words.periodWord[p]!;
  let text: string;
  if (!r.entrateCents && !r.usciteCents && !r.senzaImporto) text = say.ledgerEmpty(period);
  else {
    const fn = r.saldoCents >= 0 ? say.ledger : say.ledgerMinus;
    text = fn(period, euro(r.entrateCents), euro(r.usciteCents), euro(Math.abs(r.saldoCents)));
    if (r.senzaImporto) text += ` ${say.ledgerWaiting(r.senzaImporto)}`;
  }
  return {
    text,
    understood: true,
    intent: 'conti',
    items: [
      ...r.entrate.map((v) => ({ text: `${v.voce} ${formatCents(v.cents)}`, detail: 'Entrata' })),
      ...r.uscite.map((v) => ({ text: `${v.voce} ${formatCents(v.cents)}`, detail: 'Uscita' })),
    ],
    open: { label: openLabel.ledger, route: `/conti?p=${p}` },
  };
}

/** Words after "per" read as a client: "per il lavoro Gallo", "per Gallo". */
function clientAfterPer(tokens: Token[], used: Set<number>, ctx: BotContext): { cliente?: Cliente; at: number[] } {
  const i = tokens.findIndex((t, k) => t.norm === 'per' && !used.has(k));
  if (i < 0) return { at: [] };
  const idx = leftover(tokens, used, ctx).filter((k) => k > i && tokens[k]!.num === undefined && tokens[k]!.norm !== 'lavoro');
  const r = resolveClient(tokens, idx, ctx.dati);
  return r.cliente ? { cliente: r.cliente, at: [i, ...r.at, ...tokens.map((t, k) => (t.norm === 'lavoro' && k > i ? k : -1)).filter((k) => k >= 0)] } : { at: [] };
}

function movFields(draft: Extract<Draft, { type: 'movimento' }>, day: string, ctx: BotContext): Field[] {
  const f: Field[] = [
    { label: fieldLabel.amount, value: draft.importoCents === undefined ? words.toInvoice : formatCents(draft.importoCents), big: draft.importoCents !== undefined },
    { label: fieldLabel.category, value: draft.voce },
  ];
  if (draft.descrizione) f.push({ label: fieldLabel.what, value: draft.descrizione });
  if (draft.clienteId) f.push({ label: fieldLabel.client, value: clienteById(ctx.dati, draft.clienteId)?.nome ?? '' });
  if (draft.fornitore) f.push({ label: fieldLabel.supplier, value: draft.fornitore });
  if (draft.documento) f.push({ label: fieldLabel.document, value: [words.docLabel[draft.documento.tipo], draft.documento.numero].filter(Boolean).join(' ') });
  if (draft.lavoroId) f.push({ label: fieldLabel.job, value: ctx.dati.lavori.find((l) => l.id === draft.lavoroId)?.titolo ?? '' });
  if (draft.metodo) f.push({ label: fieldLabel.method, value: draft.metodo });
  f.push({ label: fieldLabel.day, value: day });
  return f;
}

export function spend(tokens: Token[], hit: Hit, ctx: BotContext, text: string): Reply {
  const used = range(hit.start, hit.length);
  const doc = findDoc(tokens, used);
  doc?.at.forEach((i) => used.add(i));
  const amount = findAmount(tokens, used);
  amount?.at.forEach((i) => used.add(i));
  const isDdt = doc?.tipo === 'ddt';
  if (!amount && !isDdt) return { text: say.noAmount, understood: true, intent: 'spesa' };
  const method = findMethod(tokens, ctx);
  if (method) used.add(method.at);
  const day = dayOf(tokens, ctx);
  day.at.forEach((i) => used.add(i));
  const supplier = findSupplier(tokens, ctx.dati);
  supplier?.at.forEach((i) => used.add(i));
  const client = clientAfterPer(tokens, used, ctx);
  client.at.forEach((i) => used.add(i));
  const norms = tokens.map((t) => t.norm);
  let voce = voceDa(norms, ctx.ledger.alias, ctx.ledger.vociUscita, 'Varie');
  if (voce === 'Varie' && isDdt && ctx.ledger.vociUscita.includes('Materiali')) voce = 'Materiali';
  const rest = leftover(tokens, used, ctx).filter((i) => tokens[i]!.num === undefined && !FROM.has(tokens[i]!.norm));
  // Keep small words between the kept ones: "viti e silicone", not "viti silicone".
  const span = rest.length
    ? Array.from({ length: rest.at(-1)! - rest[0]! + 1 }, (_, k) => rest[0]! + k).filter((i) => !used.has(i) && tokens[i]!.num === undefined)
    : [];
  const descrizione = span.length ? capitalize(wordsOf(tokens, span)) : undefined;
  const waiting = isDdt && !amount;
  const draft: Extract<Draft, { type: 'movimento' }> = {
    type: 'movimento', tipo: 'uscita', importoCents: amount?.cents, voce, data: day.iso, descrizione,
    clienteId: client.cliente?.id, lavoroId: client.cliente ? openJob(ctx.dati, client.cliente.id)?.id : undefined,
    fornitore: supplier?.nome, metodo: method?.metodo,
    documento: doc ? { tipo: doc.tipo, numero: doc.numero } : undefined,
    inAttesaFattura: waiting || undefined, trascrizione: text,
  };
  return { text: waiting ? say.askWaiting : say.askExpense, understood: true, intent: 'spesa', confirm: { draft, fields: movFields(draft, day.label, ctx) } };
}

export function income(tokens: Token[], hit: Hit, ctx: BotContext, text: string): Reply {
  const used = range(hit.start, hit.length);
  const amount = findAmount(tokens, used);
  if (!amount) return { text: say.noIncomeAmount, understood: true, intent: 'incasso' };
  amount.at.forEach((i) => used.add(i));
  const method = findMethod(tokens, ctx);
  if (method) used.add(method.at);
  const day = dayOf(tokens, ctx);
  day.at.forEach((i) => used.add(i));
  const norms = new Set(tokens.map((t) => t.norm));
  const acconto = norms.has('acconto') && ctx.ledger.vociEntrata.includes('Acconti');
  tokens.forEach((t, i) => (t.norm === 'acconto' || t.norm === 'saldo' || t.norm === 'lavoro' ? used.add(i) : null));
  const idx = leftover(tokens, used, ctx).filter((i) => tokens[i]!.num === undefined && !FROM.has(tokens[i]!.norm));
  const r = resolveClient(tokens, idx, ctx.dati);
  if (r.many) return whichClient(tokens, r, 'incasso');
  const job = r.cliente ? openJob(ctx.dati, r.cliente.id) : undefined;
  const draft: Extract<Draft, { type: 'movimento' }> = {
    type: 'movimento', tipo: 'entrata', importoCents: amount.cents,
    voce: acconto ? 'Acconti' : ctx.ledger.vociEntrata[0]!, data: day.iso,
    descrizione: r.cliente ? undefined : r.said ? titleCase(r.said) : undefined,
    clienteId: r.cliente?.id, lavoroId: job?.id, metodo: method?.metodo, trascrizione: text,
  };
  return { text: say.askIncome, understood: true, intent: 'incasso', confirm: { draft, fields: movFields(draft, day.label, ctx) } };
}

export function fattura(tokens: Token[], hit: Hit, ctx: BotContext, text: string): Reply {
  const used = range(hit.start, hit.length);
  const doc = findDoc(tokens, used);
  doc?.at.forEach((i) => used.add(i));
  const supplier = findSupplier(tokens, ctx.dati);
  supplier?.at.forEach((i) => used.add(i));
  const amount = findAmount(tokens, used);
  let pending = inAttesaFattura(ctx.dati.movimenti);
  if (supplier) pending = pending.filter((m) => m.fornitore && fold(m.fornitore) === fold(supplier.nome));
  if (!pending.length) {
    return { text: supplier ? say.noWaitingFrom(supplier.nome) : say.noWaiting, understood: true, intent: 'fatturaArrivata', suggestions: [] };
  }
  if (pending.length > 1 && !supplier) return { text: say.whichWaiting(pending.length), understood: true, intent: 'fatturaArrivata' };
  if (!amount) return { text: say.noInvoiceAmount, understood: true, intent: 'fatturaArrivata' };
  const m = pending[0]!;
  const day = dayOf(tokens, ctx);
  void text;
  return {
    text: say.askInvoice,
    understood: true,
    intent: 'fatturaArrivata',
    confirm: {
      draft: { type: 'fattura', movimentoId: m.id, importoCents: amount.cents, numero: doc?.tipo === 'fattura' ? doc.numero : undefined, data: day.iso },
      fields: [
        { label: fieldLabel.amount, value: formatCents(amount.cents), big: true },
        { label: fieldLabel.purchase, value: describeMov(m, ctx) },
        ...(doc?.numero ? [{ label: fieldLabel.document, value: `${words.docLabel.fattura} ${doc.numero}` }] : []),
      ],
    },
  };
}

// ── to bring ─────────────────────────────────────────────────────────────────────────────────

function listFor(job: Lavoro): string[] {
  return (job.daPortare ?? []).filter((x) => !x.fatto).map((x) => x.testo.toLowerCase());
}

export function bring(tokens: Token[], hit: Hit, ctx: BotContext): Reply {
  const first = tokens[0]!.norm;
  const question = first === 'cosa' || first === 'che' || first === 'cos';
  const hitEnd = hit.start + hit.length;
  const fromAt = tokens.findIndex((t) => FROM.has(t.norm));

  if (question) {
    const used = range(0, hitEnd);
    const w = parseWhen(tokens, ctx.now);
    w.used.forEach((i) => used.add(i));
    const idx = leftover(tokens, used, ctx);
    const r = resolveClient(tokens, idx, ctx.dati);
    if (r.many) return whichClient(tokens, r, 'daPortare');
    let jobs: Lavoro[];
    if (r.cliente) jobs = [openJob(ctx.dati, r.cliente.id)].filter((x): x is Lavoro => !!x);
    else if (w.day) {
      const day = w.day;
      const ids = new Set(
        live(ctx.dati.eventi).filter((e) => e.clienteId && new Date(e.inizio).toDateString() === day.toDateString()).map((e) => e.clienteId!),
      );
      jobs = live(ctx.dati.lavori).filter(
        (l) => l.stato !== 'completato' && (ids.has(l.clienteId) || (l.dataPosa && new Date(l.dataPosa).toDateString() === day.toDateString())),
      );
    } else jobs = live(ctx.dati.lavori).filter((l) => l.stato !== 'completato' && listFor(l).length);
    const withItems = jobs.filter((j) => listFor(j).length);
    if (!withItems.length) {
      return { text: jobs.length === 1 ? say.bringNone(jobs[0]!.titolo) : say.bringAllNone, understood: true, intent: 'daPortare' };
    }
    const text = withItems.map((j) => say.bringSome(j.titolo, listFor(j).join(', '))).join(' ');
    return {
      text,
      understood: true,
      intent: 'daPortare',
      items: withItems.flatMap((j) => listFor(j).map((x) => ({ text: capitalize(x), detail: j.titolo, route: `/lavori/${j.id}` }))),
      open: withItems.length === 1 ? { label: openLabel.job, route: `/lavori/${withItems[0]!.id}` } : undefined,
    };
  }

  // Write: "da Gallo porta il piede di porco" or "porta il piede di porco da Gallo".
  let clientIdx: number[] = [];
  let itemIdx: number[] = [];
  const after = Array.from({ length: tokens.length - hitEnd }, (_, k) => hitEnd + k);
  if (fromAt >= hitEnd) {
    itemIdx = after.filter((i) => i < fromAt);
    clientIdx = after.filter((i) => i > fromAt);
  } else if (fromAt >= 0 && fromAt < hit.start) {
    clientIdx = Array.from({ length: hit.start - fromAt - 1 }, (_, k) => fromAt + 1 + k);
    itemIdx = after;
  } else itemIdx = after;
  while (itemIdx.length && ARTICLES.has(tokens[itemIdx[0]!]!.norm)) itemIdx.shift();
  if (!itemIdx.length) return { text: say.noBringText, understood: true, intent: 'daPortare' };
  if (!clientIdx.length) return { text: say.bringWhichClient, understood: true, intent: 'daPortare' };
  const r = resolveClient(tokens, clientIdx.filter((i) => !ctx.vocab.stopWords.has(tokens[i]!.norm)), ctx.dati);
  if (r.many) return whichClient(tokens, r, 'daPortare');
  if (!r.cliente) return { text: r.said ? say.noClient(titleCase(r.said)) : say.bringWhichClient, understood: true, intent: 'daPortare' };
  const job = openJob(ctx.dati, r.cliente.id);
  if (!job || job.stato === 'completato') return { text: say.noJob(r.cliente.nome), understood: true, intent: 'daPortare' };
  const testo = capitalize(wordsOf(tokens, itemIdx));
  return {
    text: say.askBring,
    understood: true,
    intent: 'daPortare',
    confirm: {
      draft: { type: 'daPortare', lavoroId: job.id, lavoroTitolo: job.titolo, testo },
      fields: [
        { label: fieldLabel.bring, value: testo, big: true },
        { label: fieldLabel.job, value: job.titolo },
        { label: fieldLabel.client, value: r.cliente.nome },
      ],
    },
  };
}


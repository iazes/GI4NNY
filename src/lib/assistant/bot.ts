// The assistant: an Italian phrase in, an answer out. Fully on the phone, deterministic, no network.
// Reading answers at once. Writing never happens here: it returns a draft for the confirm card,
// and `actions.apply` writes only after the user taps Conferma (CLAUDE.md: read = immediate, write = confirm).
import { formatNumeric, formatRelativeDay, formatTime, sameDay } from '../format/date';
import { formatSize } from '../format/measure';
import { mapsHref, telHref } from '../native/intents';
import type { Cliente, Dati, TipoEvento } from '../store/models';
import {
  certificazioniDaRichiedere, clienteById, daFare, eventiDelGiorno, lavoriProntiSenzaData, live, nomeCliente, preventiviInAttesa,
} from '../store/queries';
import type { GlassCalcConfig, LedgerConfig } from '../config/types';
import type { Draft } from './actions';
import { bring, fattura, glass, income, ledgerRead, spend } from './bot-extra';
import { clienteInPhrase, findClienti } from './clients';
import { atHour, examples, fieldLabel, say, words } from './phrases.it';
import { capitalize, findPhrase, fold, titleCase, tokenize, type Token } from './text';
import { INTENTS, type IntentName, type Vocabulary } from './vocabulary';
import { atTime, parseWhen, toLocalIso, type When } from './when';

export interface BotContext {
  dati: Dati;
  now: Date;
  vocab: Vocabulary;
  assistantName: string;
  userName: string;
  /** Units accepted for bare numbers in measures (config units.lengthInput). */
  lengthInput: string[];
  /** Event type labels of the profile ("posa" -> "Posa"). */
  eventLabels: Record<string, string>;
  /** Glass rules and profiles (config.glassCalc). */
  glass: GlassCalcConfig;
  /** Categories and spoken aliases for income and expenses (config.ledger). */
  ledger: LedgerConfig;
}

export interface ReplyItem {
  text: string;
  detail?: string;
  route?: string;
  late?: boolean;
}
export interface Field {
  label: string;
  value: string;
  big?: boolean;
}

export interface Reply {
  /** Shown in the bubble and read aloud. */
  text: string;
  /** False only for the fallback ("non ho capito"). */
  understood: boolean;
  intent?: IntentName;
  items?: ReplyItem[];
  /** A button that opens a screen of the app. */
  open?: { label: string; route: string };
  /** A button that opens another app (phone, Maps). Tapping it is the confirmation. */
  external?: { kind: 'call' | 'maps'; label: string; href: string };
  /** A write waiting for Conferma. */
  confirm?: { draft: Draft; fields: Field[] };
  suggestions?: string[];
}

/** What the bot remembers between two phrases: only a question it asked ("Per quando?"). */
export interface Session {
  pending?: (when: When) => Reply;
}

export const openLabel = {
  agenda: 'Apri l’agenda',
  client: 'Apri la scheda',
  quotes: 'Apri i preventivi',
  jobs: 'Apri i lavori',
  fix: 'Apri Da sistemare',
  certs: 'Apri i certificati',
  sheet: 'Apri la scheda misure',
  ledger: 'Apri i conti',
  glass: 'Apri il calcolo',
  job: 'Apri il lavoro',
  call: 'Chiama',
  maps: 'Apri Maps',
  todo: 'Da fare',
  late: 'In ritardo',
} as const;

const UNITS: Record<string, number> = {
  mm: 1, millimetri: 1, millimetro: 1, cm: 10, centimetri: 10, centimetro: 10, m: 1000, mt: 1000, metri: 1000, metro: 1000,
};
const BY = new Set(['per', 'x', 'by']);
const ADDRESS_START = new Set(['via', 'viale', 'piazza', 'piazzale', 'corso', 'strada', 'vicolo', 'largo', 'localita', 'contrada', 'borgo', 'frazione']);
const PHONE_WORDS = new Set(['telefono', 'numero', 'cellulare', 'cell', 'tel', 'fisso', 'il', 'al', 'con']);
const LEADING_FILLERS = new Set(['di', 'che', 'a', 'il', 'la', 'lo', 'signor', 'signora', 'sig', 'cliente', 'un', 'una', 'nuovo']);

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const fallback = (): Reply => ({ text: say.fallback, understood: false, suggestions: [...examples.fallback] });

/** "333 1234567", "0536 123456", "+39 333 1234567" */
export function formatPhone(digits: string): string {
  let d = digits;
  let prefix = '';
  if (d.length === 12 && d.startsWith('39')) {
    prefix = '+39 ';
    d = d.slice(2);
  }
  if (d.startsWith('3') && d.length === 10) return `${prefix}${d.slice(0, 3)} ${d.slice(3)}`;
  if (d.startsWith('0') && d.length >= 9) return `${prefix}${d.slice(0, 4)} ${d.slice(4)}`;
  return prefix + d;
}

/** "oggi, tutto il giorno", "domani alle 9", "giovedì 17 alle 9:30" */
export function describeWhen(day: Date, time: { h: number; m: number } | undefined, now: Date): string {
  const d = formatRelativeDay(day, now);
  return time ? `${d} ${atHour(time.h, time.m)}` : `${d}, ${words.allDay}`;
}

/** Turns a bare number into millimetres. See DECISIONS D23 for the rule. */
export function toMm(value: number, decimal: boolean, unit: number | undefined, lengthInput: string[]): number {
  if (unit) return Math.round(value * unit);
  if (decimal && value < 10) return Math.round(value * 1000);
  if (value < 400 && lengthInput.includes('cm')) return Math.round(value * 10);
  return Math.round(value);
}

export function findDims(tokens: Token[], lengthInput: string[]): { w: number; h: number; used: Set<number> } | null {
  for (let i = 0; i < tokens.length; i++) {
    const a = tokens[i]!;
    if (a.num === undefined || a.num > 99999) continue;
    let j = i + 1;
    const ua = UNITS[tokens[j]?.norm ?? ''];
    if (ua) j++;
    if (!BY.has(tokens[j]?.norm ?? '')) continue;
    const b = tokens[j + 1];
    if (b?.num === undefined || b.num > 99999) continue;
    const ub = UNITS[tokens[j + 2]?.norm ?? ''];
    const used = new Set<number>();
    for (let k = i; k <= j + 1 + (ub ? 1 : 0); k++) used.add(k);
    const unitA = ua ?? ub;
    return { w: toMm(a.num, !!a.decimal, unitA, lengthInput), h: toMm(b.num, !!b.decimal, ub ?? ua, lengthInput), used };
  }
  return null;
}

export interface Hit {
  intent: IntentName;
  start: number;
  length: number;
}

function detect(tokens: Token[], ctx: BotContext): Hit | null {
  const dims = !!findDims(tokens, ctx.lengthInput);
  for (const intent of INTENTS) {
    if (intent === 'misura') {
      // A measure needs two numbers ("120 per 145"). With a product word it needs no trigger:
      // "finestra fissa 120 per 145 Rossi" is a measure even if "fissa" also means "book".
      if (!dims) continue;
      if (ctx.vocab.products.some((p) => findPhrase(tokens, p.say))) {
        const m = ctx.vocab.intents.misura.map((p) => findPhrase(tokens, p)).find(Boolean);
        return { intent, start: m?.start ?? 0, length: m?.length ?? 0 };
      }
    }
    for (const phrase of ctx.vocab.intents[intent]) {
      const m = findPhrase(tokens, phrase);
      if (m) return { intent, ...m };
    }
  }
  // No trigger word: "sopralluogo Rossi giovedì alle 9" is an appointment.
  const w = parseWhen(tokens, ctx.now);
  if ((w.day || w.time) && ctx.vocab.eventWords.some((e) => findPhrase(tokens, e.say))) return { intent: 'appuntamento', start: 0, length: 0 };
  // Just a name: "Rossi" opens the client.
  if (tokens.every((t) => t.num === undefined) && findClienti(ctx.dati, tokens.map((t) => t.norm).join(' ')).length) {
    return { intent: 'cercaCliente', start: 0, length: 0 };
  }
  return null;
}

export const range = (start: number, length: number) => new Set(Array.from({ length }, (_, i) => start + i));

/** Indexes of the words left once trigger, date, measures and filler words are taken out. */
export function leftover(tokens: Token[], used: Set<number>, ctx: BotContext): number[] {
  return tokens.map((_, i) => i).filter((i) => !used.has(i) && !ctx.vocab.stopWords.has(tokens[i]!.norm));
}

export interface Resolved {
  cliente?: Cliente;
  many?: Cliente[];
  /** The words used as the name, as said. */
  said: string;
  /** Token indexes read as the name. */
  at: number[];
}

/** Finds the client in the leftover words: all of them as a name first, then word by word. */
export function resolveClient(tokens: Token[], idx: number[], d: Dati): Resolved {
  const said = idx.map((i) => tokens[i]!.raw).join(' ');
  if (!idx.length) return { said, at: [] };
  const all = findClienti(d, idx.map((i) => tokens[i]!.norm).join(' '));
  if (all.length === 1) return { cliente: all[0], said, at: idx };
  if (all.length > 1) return { many: all, said, at: idx };
  const found = new Map<string, Cliente>();
  const at: number[] = [];
  for (const i of idx) {
    if (tokens[i]!.norm.length < 3 || tokens[i]!.num !== undefined) continue;
    const r = findClienti(d, tokens[i]!.norm);
    if (r.length) at.push(i);
    for (const c of r) found.set(c.id, c);
  }
  const list = [...found.values()];
  if (list.length === 1) return { cliente: list[0], said, at };
  if (list.length > 1) return { many: list, said, at };
  return { said, at: idx };
}

/** The same phrase with the client words replaced by a full name, for "Quale?" chips. */
function rebuild(tokens: Token[], at: number[], name: string): string {
  const skip = new Set(at);
  const out: string[] = [];
  tokens.forEach((t, i) => {
    if (i === at[0]) out.push(name);
    else if (!skip.has(i)) out.push(t.raw);
  });
  if (!at.length) out.push(name);
  return capitalize(out.join(' '));
}

export function whichClient(tokens: Token[], r: Resolved, intent: IntentName): Reply {
  const many = r.many!.slice(0, 5);
  return {
    text: say.whichClient(r.many!.length),
    understood: true,
    intent,
    items: many.map((c) => ({ text: c.nome, detail: c.indirizzi[0]?.testo, route: `/clienti/${c.id}` })),
    suggestions: many.slice(0, 3).map((c) => rebuild(tokens, r.at, c.nome)),
  };
}

// ── read intents ─────────────────────────────────────────────────────────────────────────────

function agenda(tokens: Token[], ctx: BotContext): Reply {
  const { dati: d, now } = ctx;
  const w = parseWhen(tokens, now);
  const day = w.day ?? new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const eventi = eventiDelGiorno(d, day);
  const todo = sameDay(day, now)
    ? daFare(d, now)
    : live(d.eventi).filter((e) => e.tipo === 'da_fare' && !e.fatto && sameDay(new Date(e.inizio), day)).map((evento) => ({ evento, inRitardo: false }));
  const dayWord = capitalize(formatRelativeDay(day, now));
  const describe = (e: (typeof eventi)[number]) => {
    const at = new Date(e.inizio);
    const who = nomeCliente(d, e.clienteId);
    // "Posa finestre Gallo" already names the client: no "da Elena Gallo" after it.
    const named = who && fold(who).split(' ').some((w) => w.length >= 4 && fold(e.titolo).includes(w));
    return say.eventAt(atHour(at.getHours(), at.getMinutes()), lowerFirst(who && !named ? words.withClient(e.titolo, who) : e.titolo));
  };
  let text = eventi.length ? say.agendaSome(dayWord, eventi.length, describe(eventi[0]!)) : say.agendaNone(dayWord);
  if (todo.length) text += ` ${say.agendaTodo(todo.length)}`;
  const items: ReplyItem[] = [
    ...eventi.map((e) => ({
      text: `${formatTime(new Date(e.inizio))} ${e.titolo}`,
      detail: [nomeCliente(d, e.clienteId), e.indirizzo].filter(Boolean).join(' · ') || undefined,
      route: e.clienteId ? `/clienti/${e.clienteId}` : '/agenda',
    })),
    ...todo.map(({ evento, inRitardo }) => ({
      text: evento.titolo,
      detail: inRitardo ? openLabel.late : openLabel.todo,
      late: inRitardo,
      route: '/agenda',
    })),
  ];
  return { text, understood: true, intent: 'agenda', items, open: { label: openLabel.agenda, route: '/agenda' } };
}

function quotes(ctx: BotContext): Reply {
  const list = preventiviInAttesa(ctx.dati, ctx.now);
  if (!list.length) return { text: say.quotesNone, understood: true, intent: 'preventiviInAttesa' };
  const first = list[0]!;
  return {
    text: say.quotesSome(list.length, nomeCliente(ctx.dati, first.prev.clienteId), first.giorni),
    understood: true,
    intent: 'preventiviInAttesa',
    items: list.map(({ prev, giorni }) => ({
      text: nomeCliente(ctx.dati, prev.clienteId),
      detail: `${prev.numero} · ${words.waiting(giorni)}`,
      route: `/preventivi/${prev.id}`,
    })),
    open: { label: openLabel.quotes, route: '/lavori?v=preventivi' },
  };
}

function ready(ctx: BotContext): Reply {
  const list = lavoriProntiSenzaData(ctx.dati);
  if (!list.length) return { text: say.readyNone, understood: true, intent: 'lavoriSenzaData' };
  return {
    text: say.readySome(list.length, lowerFirst(list[0]!.titolo)),
    understood: true,
    intent: 'lavoriSenzaData',
    items: list.map((l) => ({ text: l.titolo, detail: nomeCliente(ctx.dati, l.clienteId), route: `/lavori/${l.id}` })),
    open: { label: openLabel.jobs, route: '/lavori' },
  };
}

function toFix(ctx: BotContext): Reply {
  const list = live(ctx.dati.daSistemare);
  const certs = certificazioniDaRichiedere(ctx.dati);
  if (!list.length && !certs.length) return { text: say.fixNone, understood: true, intent: 'daSistemare' };
  return {
    text: certs.length ? say.fixAndCerts(list.length, certs.length) : say.fixSome(list.length),
    understood: true,
    intent: 'daSistemare',
    items: [
      ...list.map((x) => ({ text: capitalize(x.testo), route: '/da-sistemare' })),
      ...certs.map((c) => ({ text: words.ddt(c.ddtNumero ?? '?'), detail: lavoroTitle(ctx, c.lavoroId), route: '/certificazioni' })),
    ],
    open: { label: openLabel.fix, route: '/da-sistemare' },
  };
}

const lavoroTitle = (ctx: BotContext, id?: string) => ctx.dati.lavori.find((l) => l.id === id)?.titolo;

function certs(ctx: BotContext): Reply {
  const list = certificazioniDaRichiedere(ctx.dati);
  if (!list.length) return { text: say.certsNone, understood: true, intent: 'certificazioni' };
  return {
    text: say.certsSome(list.length, words.ddt(list[0]!.ddtNumero ?? '?')),
    understood: true,
    intent: 'certificazioni',
    items: list.map((c) => ({ text: words.ddt(c.ddtNumero ?? '?'), detail: lavoroTitle(ctx, c.lavoroId), route: '/certificazioni' })),
    open: { label: openLabel.certs, route: '/certificazioni' },
  };
}

function findClient(tokens: Token[], hit: Hit, ctx: BotContext): Reply {
  const idx = leftover(tokens, range(hit.start, hit.length), ctx);
  if (!idx.length) return { text: say.noClientName, understood: true, intent: 'cercaCliente', suggestions: [...examples.fallback] };
  const r = resolveClient(tokens, idx, ctx.dati);
  if (r.many) return whichClient(tokens, r, 'cercaCliente');
  if (!r.cliente) return { text: say.noClient(titleCase(r.said)), understood: true, intent: 'cercaCliente' };
  const c = r.cliente;
  return {
    text: say.clientFound(c.nome, c.indirizzi[0]?.testo),
    understood: true,
    intent: 'cercaCliente',
    open: { label: openLabel.client, route: `/clienti/${c.id}` },
  };
}

function call(tokens: Token[], hit: Hit, ctx: BotContext): Reply {
  const idx = leftover(tokens, range(hit.start, hit.length), ctx);
  if (!idx.length) return { text: say.noClientName, understood: true, intent: 'chiama' };
  const r = resolveClient(tokens, idx, ctx.dati);
  if (r.many) return whichClient(tokens, r, 'chiama');
  if (!r.cliente) return { text: say.noClient(titleCase(r.said)), understood: true, intent: 'chiama' };
  const c = r.cliente;
  const phone = c.telefoni[0];
  if (!phone) return { text: say.noPhone(c.nome), understood: true, intent: 'chiama', open: { label: openLabel.client, route: `/clienti/${c.id}` } };
  return {
    text: say.callAsk(c.nome, phone),
    understood: true,
    intent: 'chiama',
    external: { kind: 'call', label: openLabel.call, href: telHref(phone) },
  };
}

function navigate(tokens: Token[], hit: Hit, ctx: BotContext): Reply {
  const w = parseWhen(tokens, ctx.now);
  const used = new Set([...range(hit.start, hit.length), ...w.used]);
  const idx = leftover(tokens, used, ctx);
  const go = (where: string): Reply => ({
    text: say.goAsk(where),
    understood: true,
    intent: 'naviga',
    external: { kind: 'maps', label: openLabel.maps, href: mapsHref(where) },
  });
  if (idx.length) {
    const r = resolveClient(tokens, idx, ctx.dati);
    if (r.many) return whichClient(tokens, r, 'naviga');
    if (r.cliente) {
      const where = r.cliente.indirizzi[0]?.testo;
      return where ? go(where) : { text: say.noAddress(r.cliente.nome), understood: true, intent: 'naviga' };
    }
  }
  // "portami dal cliente delle tre": the appointment at that hour today.
  if (w.time) {
    const e = eventiDelGiorno(ctx.dati, w.day ?? ctx.now).find((x) => new Date(x.inizio).getHours() === w.time!.h);
    const where = e?.indirizzo ?? clienteById(ctx.dati, e?.clienteId)?.indirizzi[0]?.testo;
    if (where) return go(where);
  }
  // Anything else is an address said as it is: "portami in via Roma 12 a Sassuolo".
  const free = tokens.filter((_, i) => !used.has(i)).map((t) => t.raw);
  while (free.length && ctx.vocab.stopWords.has(fold(free[0]!))) free.shift();
  if (free.length) return go(titleCase(free.join(' ')));
  return { text: say.noPlace, understood: true, intent: 'naviga' };
}

// ── write intents (always a confirm card) ──────────────────────────────────────────────────────

function newClient(tokens: Token[], hit: Hit, ctx: BotContext): Reply {
  const after = tokens.map((_, i) => i).filter((i) => i >= hit.start + hit.length || i < hit.start);
  // Phone: the run of numbers, 6 to 13 digits in all.
  let phoneAt: number[] = [];
  for (let k = 0; k < after.length; k++) {
    const run: number[] = [];
    for (let j = k; j < after.length && tokens[after[j]!]!.num !== undefined && !tokens[after[j]!]!.decimal; j++) run.push(after[j]!);
    const digits = run.map((i) => (/\d/.test(tokens[i]!.raw) ? tokens[i]!.raw.replace(/\D/g, '') : String(tokens[i]!.num))).join('');
    if (digits.length >= 6 && digits.length <= 13) {
      phoneAt = run;
      break;
    }
  }
  const digits = phoneAt.map((i) => (/\d/.test(tokens[i]!.raw) ? tokens[i]!.raw.replace(/\D/g, '') : String(tokens[i]!.num))).join('');
  const addrStart = after.find((i) => ADDRESS_START.has(tokens[i]!.norm) && !phoneAt.includes(i));
  const nameIdx = after.filter((i) => !phoneAt.includes(i) && (addrStart === undefined || i < addrStart) && !PHONE_WORDS.has(tokens[i]!.norm));
  while (nameIdx.length && LEADING_FILLERS.has(tokens[nameIdx[0]!]!.norm)) nameIdx.shift();
  const nome = titleCase(nameIdx.map((i) => tokens[i]!.raw).join(' ').trim());
  if (!nome) return { text: say.noNewClientName, understood: true, intent: 'nuovoCliente' };
  const indirizzo =
    addrStart === undefined
      ? undefined
      : titleCase(after.filter((i) => i >= addrStart && !phoneAt.includes(i) && !PHONE_WORDS.has(tokens[i]!.norm)).map((i) => tokens[i]!.raw).join(' '));
  const telefono = digits ? formatPhone(digits) : undefined;
  const fields: Field[] = [{ label: fieldLabel.name, value: nome, big: true }];
  if (telefono) fields.push({ label: fieldLabel.phone, value: telefono, big: true });
  if (indirizzo) fields.push({ label: fieldLabel.address, value: indirizzo });
  if (live(ctx.dati.clienti).some((c) => fold(c.nome) === fold(nome))) fields.push({ label: fieldLabel.note, value: say.sameName(nome) });
  return {
    text: say.askNewClient,
    understood: true,
    intent: 'nuovoCliente',
    confirm: { draft: { type: 'cliente', nome, telefono, indirizzo }, fields },
  };
}

function reminder(tokens: Token[], hit: Hit, ctx: BotContext): Reply {
  const w = parseWhen(tokens, ctx.now);
  const used = new Set([...range(hit.start, hit.length), ...w.used]);
  const idx = tokens.map((_, i) => i).filter((i) => !used.has(i));
  while (idx.length && LEADING_FILLERS.has(tokens[idx[0]!]!.norm)) idx.shift();
  const testo = capitalize(idx.map((i) => tokens[i]!.raw).join(' '));
  if (!testo) return { text: say.noReminderText, understood: true, intent: 'promemoria' };
  const day = w.day ?? new Date(ctx.now.getFullYear(), ctx.now.getMonth(), ctx.now.getDate());
  const cliente = clienteInPhrase(ctx.dati, idx.map((i) => tokens[i]!.norm));
  const fields: Field[] = [
    { label: fieldLabel.what, value: testo, big: true },
    { label: fieldLabel.when, value: capitalize(describeWhen(day, w.time, ctx.now)), big: true },
  ];
  if (cliente) fields.push({ label: fieldLabel.client, value: cliente.nome });
  return {
    text: say.askReminder,
    understood: true,
    intent: 'promemoria',
    confirm: {
      draft: { type: 'promemoria', testo, inizio: toLocalIso(atTime(day, w.time)), tuttoIlGiorno: !w.time, clienteId: cliente?.id },
      fields,
    },
  };
}

function appointment(tokens: Token[], hit: Hit, ctx: BotContext): Reply | { pending: Session['pending']; reply: Reply } {
  const used = range(hit.start, hit.length);
  let tipo: TipoEvento = 'appuntamento';
  for (const e of ctx.vocab.eventWords) {
    const m = findPhrase(tokens, e.say, used);
    if (m) {
      tipo = e.tipo as TipoEvento;
      for (let k = m.start; k < m.start + m.length; k++) used.add(k);
      break;
    }
  }
  for (const p of ctx.vocab.products) {
    const m = findPhrase(tokens, p.say, used);
    if (m) for (let k = m.start; k < m.start + m.length; k++) used.add(k);
  }
  const w = parseWhen(tokens, ctx.now);
  for (const i of w.used) used.add(i);
  const idx = leftover(tokens, used, ctx);
  const r = resolveClient(tokens, idx, ctx.dati);
  if (r.many) return whichClient(tokens, r, 'appuntamento');
  const label = ctx.eventLabels[tipo] ?? capitalize(tipo);
  const who = r.cliente?.nome ?? (r.said ? titleCase(r.said) : '');
  const build = (when: When): Reply => {
    const day = when.day!;
    const fields: Field[] = [
      { label: fieldLabel.type, value: label },
      { label: fieldLabel.when, value: capitalize(describeWhen(day, when.time, ctx.now)), big: true },
    ];
    if (who) fields.push({ label: fieldLabel.client, value: r.cliente ? who : say.notInList(who) });
    const indirizzo = r.cliente?.indirizzi[0]?.testo;
    if (indirizzo) fields.push({ label: fieldLabel.address, value: indirizzo });
    return {
      text: say.askEvent,
      understood: true,
      intent: 'appuntamento',
      confirm: {
        draft: {
          type: 'evento', tipo, titolo: who ? words.withClient(label, who) : label,
          inizio: toLocalIso(atTime(day, when.time ?? { h: 9, m: 0 })), clienteId: r.cliente?.id, indirizzo,
        },
        fields,
      },
    };
  };
  if (!w.day) {
    return { pending: (when) => build(when), reply: { text: say.askWhen, understood: true, intent: 'appuntamento' } };
  }
  return build(w);
}

function measure(tokens: Token[], hit: Hit, ctx: BotContext, text: string): Reply {
  const dims = findDims(tokens, ctx.lengthInput);
  if (!dims) return { text: say.noMeasure, understood: true, intent: 'misura' };
  const used = new Set([...range(hit.start, hit.length), ...dims.used]);
  let prodotto = '';
  let quantita = 1;
  for (const p of ctx.vocab.products) {
    const m = findPhrase(tokens, p.say, used);
    if (!m) continue;
    prodotto = p.product;
    for (let k = m.start; k < m.start + m.length; k++) used.add(k);
    const q = tokens[m.start - 1];
    if (q?.num !== undefined && !q.decimal && q.num >= 1 && q.num <= 50 && !used.has(m.start - 1)) {
      quantita = q.num;
      used.add(m.start - 1);
    }
    break;
  }
  const idx = leftover(tokens, used, ctx).filter((i) => tokens[i]!.num === undefined && !(tokens[i]!.norm in UNITS));
  const r = resolveClient(tokens, idx, ctx.dati);
  if (r.many) return whichClient(tokens, r, 'misura');
  if (!r.cliente) {
    return { text: r.said ? say.noClient(titleCase(r.said)) : say.noClientName, understood: true, intent: 'misura' };
  }
  const c = r.cliente;
  const scheda = live(ctx.dati.schede)
    .filter((s) => s.clienteId === c.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  const schedaTitolo = scheda?.titolo ?? words.newSheet(formatNumeric(ctx.now));
  const name = capitalize(prodotto || words.unknownProduct);
  return {
    text: say.askMeasure,
    understood: true,
    intent: 'misura',
    confirm: {
      draft: {
        type: 'misura', clienteId: c.id, schedaId: scheda?.id, schedaTitolo, prodotto: prodotto || name,
        quantita, larghezzaMm: dims.w, altezzaMm: dims.h, trascrizione: text,
      },
      fields: [
        { label: fieldLabel.size, value: formatSize(dims.w, dims.h), big: true },
        { label: fieldLabel.product, value: name },
        { label: fieldLabel.quantity, value: words.pieces(quantita) },
        { label: fieldLabel.client, value: c.nome },
        { label: fieldLabel.sheet, value: scheda ? scheda.titolo : words.newSheetLabel(schedaTitolo) },
      ],
    },
  };
}

// ── entry point ──────────────────────────────────────────────────────────────────────────────

export function respond(text: string, ctx: BotContext, session: Session = {}): { reply: Reply; session: Session } {
  const tokens = tokenize(text);
  if (!tokens.length) return { reply: { text: say.empty, understood: false, suggestions: [...examples.start] }, session };
  const hit = detect(tokens, ctx);

  // Answer to "Per quando?": only a date or time, no new request.
  if (session.pending && !hit) {
    const w = parseWhen(tokens, ctx.now);
    if (w.day) return { reply: session.pending(w), session: {} };
  }
  if (!hit) return { reply: fallback(), session: {} };

  switch (hit.intent) {
    case 'aiuto':
      return { reply: { text: say.help(ctx.assistantName), understood: true, intent: 'aiuto', suggestions: [...examples.help] }, session: {} };
    case 'agenda':
      return { reply: agenda(tokens, ctx), session: {} };
    case 'preventiviInAttesa':
      return { reply: quotes(ctx), session: {} };
    case 'lavoriSenzaData':
      return { reply: ready(ctx), session: {} };
    case 'daSistemare':
      return { reply: toFix(ctx), session: {} };
    case 'certificazioni':
      return { reply: certs(ctx), session: {} };
    case 'cercaCliente':
      return { reply: findClient(tokens, hit, ctx), session: {} };
    case 'chiama':
      return { reply: call(tokens, hit, ctx), session: {} };
    case 'naviga':
      return { reply: navigate(tokens, hit, ctx), session: {} };
    case 'nuovoCliente':
      return { reply: newClient(tokens, hit, ctx), session: {} };
    case 'promemoria':
      return { reply: reminder(tokens, hit, ctx), session: {} };
    case 'appuntamento': {
      const r = appointment(tokens, hit, ctx);
      return 'pending' in r ? { reply: r.reply, session: { pending: r.pending } } : { reply: r, session: {} };
    }
    case 'misura':
      return { reply: measure(tokens, hit, ctx, text), session: {} };
    case 'vetri':
      return { reply: glass(tokens, hit, ctx), session: {} };
    case 'conti':
      return { reply: ledgerRead(tokens, ctx), session: {} };
    case 'spesa':
      return { reply: spend(tokens, hit, ctx, text), session: {} };
    case 'incasso':
      return { reply: income(tokens, hit, ctx, text), session: {} };
    case 'fatturaArrivata':
      return { reply: fattura(tokens, hit, ctx, text), session: {} };
    case 'daPortare':
      return { reply: bring(tokens, hit, ctx), session: {} };
  }
}

/** What to say after a confirmed write. */
export function savedText(draft: Draft, now: Date): string {
  switch (draft.type) {
    case 'cliente':
      return say.savedClient(draft.nome);
    case 'promemoria': {
      const d = new Date(draft.inizio);
      return say.savedReminder(describeWhen(d, draft.tuttoIlGiorno ? undefined : { h: d.getHours(), m: d.getMinutes() }, now));
    }
    case 'evento': {
      const d = new Date(draft.inizio);
      return say.savedEvent(describeWhen(d, { h: d.getHours(), m: d.getMinutes() }, now));
    }
    case 'misura':
      return say.savedMeasure(draft.schedaTitolo);
    case 'movimento':
      return draft.inAttesaFattura ? say.savedWaiting : draft.tipo === 'entrata' ? say.savedIncome : say.savedExpense;
    case 'fattura':
      return say.savedInvoice;
    case 'daPortare':
      return say.savedBring(draft.testo, draft.lavoroTitolo);
  }
}

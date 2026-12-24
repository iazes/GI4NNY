// Building and changing a quote the way the father does it (SPEC §4.4): rows from the measure sheet
// priced per m², fixed items added with a tap, prices still to be asked typed by hand. Pure.
import { prezzoPezzo, rigaFissa, type PriceProblem } from '../calc/prezzo';
import type { Config } from '../config/types';
import type { Dati, Id, Preventivo, SchedaMisure, Voce } from '../store/models';

const newId = (prefix: string) => `${prefix}${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;

/** Next quote number from the format ("{YYYY}-{NNN}"): highest number of this year + 1. */
export function nextNumero(format: string, existing: string[], now: Date): string {
  const year = String(now.getFullYear());
  let max = 0;
  for (const n of existing) {
    if (!n.includes(year)) continue;
    const m = /(\d+)\D*$/.exec(n.replace(year, ''));
    if (m) max = Math.max(max, Number(m[1]));
  }
  return format.replace('{YYYY}', year).replace(/\{(N+)\}/, (_, ns: string) => String(max + 1).padStart(ns.length, '0'));
}

/** Price a row priced per m²; a missing surcharge price leaves the row at 0 and says which. */
function priceMq(v: Voce, cfg: Config): { voce: Voce; problem?: PriceProblem } {
  if (v.calcolo?.kind !== 'mq') return { voce: v };
  const c = v.calcolo;
  const r = prezzoPezzo({ larghezzaMm: c.larghezzaMm, altezzaMm: c.altezzaMm, quantita: v.quantita, tipo: c.tipo, sovrapprezzi: c.sovrapprezzi }, cfg.pricing);
  if ('problema' in r) return { voce: { ...v, prezzoUnitarioCents: 0 }, problem: r };
  return { voce: { ...v, descrizione: `${capitalize(c.prodotto)} ${r.descrizione.charAt(0).toLowerCase()}${r.descrizione.slice(1)}`, prezzoUnitarioCents: r.prezzoUnitarioCents } };
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A new quote from a measure sheet: one row per measure, first price type of the config. */
export function daScheda(s: SchedaMisure, d: Dati, cfg: Config, now: Date, stamp: string): Preventivo {
  const tipo = cfg.pricing.prezziMq[0]?.id ?? '';
  const voci = s.righe.map((r) => {
    const v: Voce = {
      id: newId('v'), descrizione: r.prodotto, quantita: r.quantita, prezzoUnitarioCents: 0, rigaMisuraId: r.id,
      calcolo: { kind: 'mq', tipo, larghezzaMm: r.larghezzaMm, altezzaMm: r.altezzaMm, sovrapprezzi: [], prodotto: r.prodotto },
    };
    return priceMq(v, cfg).voce;
  });
  return {
    id: newId('p'), createdAt: stamp, updatedAt: stamp,
    numero: nextNumero(cfg.quotes.numberFormat, d.preventivi.map((p) => p.numero), now),
    clienteId: s.clienteId, schedaId: s.id, voci,
    // Price per m² already includes fitting (interview 19/12/2026): no separate labour.
    manodopera: { modalita: 'inclusa', valore: 0 },
    scontoCents: 0, ivaBp: cfg.money.defaultVatBp, stato: 'da_preparare',
  };
}

/** Works every per-m² row out again (after a type or surcharge change). */
export function ricalcola(p: Preventivo, cfg: Config): { preventivo: Preventivo; problems: PriceProblem[] } {
  const problems: PriceProblem[] = [];
  const voci = p.voci.map((v) => {
    const r = priceMq(v, cfg);
    if (r.problem) problems.push(r.problem);
    return r.voce;
  });
  return { preventivo: { ...p, voci }, problems };
}

/** Adds a fixed item (cassonetto, motore…). Without a price in config the typed price is required. */
export function aggiungiFissa(p: Preventivo, id: string, quantita: number, cfg: Config, prezzoScritto?: number): Preventivo | PriceProblem {
  const r = rigaFissa(id, quantita, cfg.pricing, prezzoScritto);
  if ('problema' in r) return r;
  const v: Voce = { id: newId('v'), descrizione: r.descrizione, quantita, prezzoUnitarioCents: r.prezzoUnitarioCents, calcolo: { kind: 'fissa', id } };
  return { ...p, voci: [...p.voci, v] };
}

export const cambiaVoce = (p: Preventivo, id: Id, change: (v: Voce) => Voce): Preventivo => ({
  ...p, voci: p.voci.map((v) => (v.id === id ? change(v) : v)),
});

export const togliVoce = (p: Preventivo, id: Id): Preventivo => ({ ...p, voci: p.voci.filter((v) => v.id !== id) });

/** A copy to change for another client or another version: new number, back to "da preparare". */
export function duplica(p: Preventivo, d: Dati, cfg: Config, now: Date, stamp: string): Preventivo {
  return {
    ...structuredClone(p), id: newId('p'), createdAt: stamp, updatedAt: stamp,
    numero: nextNumero(cfg.quotes.numberFormat, d.preventivi.map((x) => x.numero), now),
    stato: 'da_preparare', inviatoIl: undefined, pdf: undefined,
    voci: p.voci.map((v) => ({ ...v, id: newId('v') })),
  };
}

/** The job born from an accepted quote (SPEC §4.4 point 4). */
export function lavoroDa(p: Preventivo, d: Dati, stamp: string, titolo: string) {
  const scheda = d.schede.find((s) => s.id === p.schedaId);
  return {
    id: newId('l'), createdAt: stamp, updatedAt: stamp, titolo, clienteId: p.clienteId, preventivoId: p.id,
    tipo: scheda?.righe[0]?.prodotto ?? '', stato: 'da_iniziare' as const, materiali: [], foto: [],
  };
}

// Glass sizes from the outer frame size, the way the father works them out on the calculator
// (interview 19/12/2026, SPEC §4.11). Pure and step by step: every step is returned so the screen
// can show how the number came out, and a wrong rule is easy to spot and fix in the config.
//
//   width:  inner = total − frame side × 2
//           sashes = inner + rebate (12) − centre gap (7 per joint), divided by the sashes
//           glass  = sash − sash side × 2 − glass gap (10)
//   height: inner = total − frame top − frame bottom
//           sash  = inner + rebate (12)
//           glass = sash − sash top − sash bottom − glass gap (10)
import type { GlassCalcConfig, GlassProfile } from '../config/types';
import { group } from '../format/measure';

export interface GlassInput {
  larghezzaMm: number;
  altezzaMm: number;
  ante: number;
  profilo: GlassProfile;
}

export interface Step {
  /** Plain Italian, for the screen: "Misura interna del telaio". */
  label: string;
  /** "1.200 − 50 − 50" */
  formula: string;
  mm: number;
}

export interface GlassResult {
  interno: { larghezzaMm: number; altezzaMm: number };
  anta: { larghezzaMm: number; altezzaMm: number };
  vetro: { larghezzaMm: number; altezzaMm: number };
  ante: number;
  passiLarghezza: Step[];
  passiAltezza: Step[];
}

export type GlassError = 'misure' | 'ante' | 'troppoPiccolo';

const fmt = (n: number) => group(Math.round(n));

export function calcolaVetri(input: GlassInput, rules: GlassCalcConfig): GlassResult | { error: GlassError } {
  const { larghezzaMm: L, altezzaMm: H, ante, profilo: p } = input;
  if (!(L > 0 && H > 0) || L > 10_000 || H > 10_000) return { error: 'misure' };
  if (!Number.isInteger(ante) || ante < 1 || ante > 6) return { error: 'ante' };
  const round = rules.arrotonda === 'vicino' ? Math.round : Math.floor;
  const gap = rules.ariaVetroPerLato ? rules.ariaVetroMm * 2 : rules.ariaVetroMm;
  const gapText = rules.ariaVetroPerLato ? `${fmt(rules.ariaVetroMm)} − ${fmt(rules.ariaVetroMm)}` : fmt(rules.ariaVetroMm);

  // width
  const intL = L - p.telaio.latoMm * 2;
  const joints = ante - 1;
  const allSashes = intL + rules.battutaMm - rules.ariaCentraleMm * joints;
  const divide = rules.dividiPerAnte ? ante : 1;
  const antaL = round(allSashes / divide);
  const vetroL = antaL - p.anta.latoMm * 2 - gap;

  // height
  const intH = H - p.telaio.sopraMm - p.telaio.sottoMm;
  const antaH = intH + rules.battutaMm;
  const vetroH = antaH - p.anta.sopraMm - p.anta.sottoMm - gap;

  if (vetroL <= 0 || vetroH <= 0) return { error: 'troppoPiccolo' };

  const sashFormula = [
    `${fmt(intL)} + ${fmt(rules.battutaMm)}`,
    joints ? ` − ${fmt(rules.ariaCentraleMm)}${joints > 1 ? ` × ${joints}` : ''}` : '',
  ].join('');
  return {
    interno: { larghezzaMm: intL, altezzaMm: intH },
    anta: { larghezzaMm: antaL, altezzaMm: antaH },
    vetro: { larghezzaMm: vetroL, altezzaMm: vetroH },
    ante,
    passiLarghezza: [
      { label: 'Misura interna del telaio', formula: `${fmt(L)} − ${fmt(p.telaio.latoMm)} − ${fmt(p.telaio.latoMm)}`, mm: intL },
      {
        label: divide > 1 ? `Larghezza di ogni anta (${ante} ante)` : 'Larghezza dell’anta',
        formula: divide > 1 ? `(${sashFormula}) ÷ ${divide}` : sashFormula,
        mm: antaL,
      },
      { label: 'Larghezza del vetro', formula: `${fmt(antaL)} − ${fmt(p.anta.latoMm)} − ${fmt(p.anta.latoMm)} − ${gapText}`, mm: vetroL },
    ],
    passiAltezza: [
      { label: 'Misura interna del telaio', formula: `${fmt(H)} − ${fmt(p.telaio.sopraMm)} − ${fmt(p.telaio.sottoMm)}`, mm: intH },
      { label: 'Altezza dell’anta', formula: `${fmt(intH)} + ${fmt(rules.battutaMm)}`, mm: antaH },
      { label: 'Altezza del vetro', formula: `${fmt(antaH)} − ${fmt(p.anta.sopraMm)} − ${fmt(p.anta.sottoMm)} − ${gapText}`, mm: vetroH },
    ],
  };
}

/** One line per glass for the order to the glazier: "2 vetri 422 × 1.252 mm". */
export function rigaOrdine(r: GlassResult, pezzi = 1): string {
  const k = r.ante * pezzi;
  return `${k} ${k === 1 ? 'vetro' : 'vetri'} ${fmt(r.vetro.larghezzaMm)} × ${fmt(r.vetro.altezzaMm)} mm`;
}

/** Sashes read from the opening written on a measure row: "2 ante", "due ante", "scorrevole" → 2. */
export function anteDaApertura(apertura: string | undefined, prodotto: string): number {
  const t = `${apertura ?? ''} ${prodotto}`.toLowerCase();
  const words: Record<string, number> = { una: 1, un: 1, due: 2, tre: 3, quattro: 4 };
  const m = /(\d|una|un|due|tre|quattro)\s*['’]?\s*ant[ae]/.exec(t);
  if (m) return Number(m[1]) || words[m[1]!] || 1;
  if (/scorrevol|alzante/.test(t)) return 2;
  return 1;
}

export interface OrderLine {
  pezzi: number;
  larghezzaMm: number;
  altezzaMm: number;
}

/**
 * One glass order from a measure sheet: every row worked out, equal sizes summed.
 * Rows the calculation refuses are returned apart, never guessed.
 */
export function ordineVetri(
  righe: { id: string; prodotto: string; quantita: number; larghezzaMm: number; altezzaMm: number; apertura?: string }[],
  rules: GlassCalcConfig,
  profilo: GlassProfile,
): { righe: OrderLine[]; scartate: string[] } {
  const map = new Map<string, OrderLine>();
  const scartate: string[] = [];
  for (const r of righe) {
    const ante = anteDaApertura(r.apertura, r.prodotto);
    const res = calcolaVetri({ larghezzaMm: r.larghezzaMm, altezzaMm: r.altezzaMm, ante, profilo }, rules);
    if ('error' in res) {
      scartate.push(r.id);
      continue;
    }
    const key = `${res.vetro.larghezzaMm}x${res.vetro.altezzaMm}`;
    const line = map.get(key) ?? { pezzi: 0, larghezzaMm: res.vetro.larghezzaMm, altezzaMm: res.vetro.altezzaMm };
    line.pezzi += ante * r.quantita;
    map.set(key, line);
  }
  return { righe: [...map.values()].sort((a, b) => b.larghezzaMm * b.altezzaMm - a.larghezzaMm * a.altezzaMm), scartate };
}

/** The order as text for WhatsApp: one line per size. */
export function testoOrdine(lines: OrderLine[], intro: string): string {
  return [intro, ...lines.map((l) => `${l.pezzi} × ${group(l.larghezzaMm)} × ${group(l.altezzaMm)} mm`)].join('\n');
}

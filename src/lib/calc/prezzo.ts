// Quote prices the way the father makes them (interview 19/12/2026, SPEC §4.4):
// windows by the square metre (material and fitting included, VAT excluded) plus surcharges,
// and fixed items (roller box, motor, shutter…) priced per piece. Money is integer cents throughout;
// areas are kept in square millimetres until the single rounding to cents.
import type { PricingConfig } from '../config/types';
import { percentOf } from '../format/money';

/** Area in m² for display: 1200 × 1450 mm → 1.74 */
export const areaMq = (larghezzaMm: number, altezzaMm: number) => (larghezzaMm * altezzaMm) / 1_000_000;

/** cents × mm² / 1e6, rounded half up, without floats on the money. */
const centsForArea = (centsMq: number, mm2: number) => Math.floor((centsMq * mm2 + 500_000) / 1_000_000);

export interface PezzoMq {
  larghezzaMm: number;
  altezzaMm: number;
  quantita: number;
  /** id from pricing.prezziMq */
  tipo: string;
  /** ids from pricing.sovrapprezzi */
  sovrapprezzi: string[];
}

export interface Riga {
  descrizione: string;
  quantita: number;
  /** Price of one piece. */
  prezzoUnitarioCents: number;
  totaleCents: number;
}

export type PriceProblem = { problema: 'tipo'; id: string } | { problema: 'daChiedere'; id: string; nome: string };

/** Price of one priced-by-area item. Surcharges with no price yet are reported, never guessed. */
export function prezzoPezzo(p: PezzoMq, cfg: PricingConfig): Riga | PriceProblem {
  const tipo = cfg.prezziMq.find((t) => t.id === p.tipo);
  if (!tipo) return { problema: 'tipo', id: p.tipo };
  const minMm2 = Math.round(cfg.minimoMq * 1_000_000);
  const mm2 = Math.max(p.larghezzaMm * p.altezzaMm, minMm2);
  let unit = centsForArea(tipo.centsMq, mm2);
  const base = unit;
  const nomi: string[] = [];
  for (const id of p.sovrapprezzi) {
    const s = cfg.sovrapprezzi.find((x) => x.id === id);
    if (!s) continue;
    if (s.tipo === 'percentuale') {
      if (s.percentuale === undefined) return { problema: 'daChiedere', id: s.id, nome: s.nome };
      unit += percentOf(base, Math.round(s.percentuale * 100));
    } else {
      if (s.cents === null) return { problema: 'daChiedere', id: s.id, nome: s.nome };
      unit += s.tipo === 'mq' ? centsForArea(s.cents, mm2) : s.cents;
    }
    nomi.push(s.nome.toLowerCase());
  }
  const misura = `${p.larghezzaMm} × ${p.altezzaMm} mm`;
  const descrizione = [`${tipo.nome} ${misura}`, ...nomi].join(', ');
  return { descrizione, quantita: p.quantita, prezzoUnitarioCents: unit, totaleCents: unit * p.quantita };
}

export function rigaFissa(id: string, quantita: number, cfg: PricingConfig, prezzoScritto?: number): Riga | PriceProblem {
  const v = cfg.vociFisse.find((x) => x.id === id);
  if (!v) return { problema: 'tipo', id };
  const unit = prezzoScritto ?? v.cents;
  if (unit === null || unit === undefined) return { problema: 'daChiedere', id: v.id, nome: v.nome };
  return { descrizione: v.nome, quantita, prezzoUnitarioCents: unit, totaleCents: unit * quantita };
}

export interface Totali {
  imponibileCents: number;
  scontoCents: number;
  ivaCents: number;
  totaleCents: number;
}

/** VAT on the discounted total, rounded half up (TASKS M7). */
export function totali(righe: Riga[], scontoCents: number, ivaBp: number): Totali {
  const lordo = righe.reduce((s, r) => s + r.totaleCents, 0);
  const sconto = Math.min(Math.max(scontoCents, 0), lordo);
  const imponibile = lordo - sconto;
  const iva = percentOf(imponibile, ivaBp);
  return { imponibileCents: imponibile, scontoCents: sconto, ivaCents: iva, totaleCents: imponibile + iva };
}

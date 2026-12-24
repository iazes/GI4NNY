import { describe, expect, it } from 'vitest';
import { areaMq, prezzoPezzo, rigaFissa, totali, type Riga } from '../../src/lib/calc/prezzo';
import type { PricingConfig } from '../../src/lib/config/types';
import example from '../../config/gi4nny.config.example.json';

const base = example.pricing as unknown as PricingConfig;
const cfg: PricingConfig = {
  ...base,
  sovrapprezzi: [
    { id: 'color_legno', nome: 'Color legno', tipo: 'mq', cents: 5000 },
    { id: 'maniglia', nome: 'Maniglia di design', tipo: 'pezzo', cents: 2500 },
    { id: 'urgente', nome: 'Urgente', tipo: 'percentuale', cents: null, percentuale: 10 },
  ],
  vociFisse: [...base.vociFisse.map((v) => (v.id === 'cassonetto' ? { ...v, cents: 12000 } : v))],
};
const riga = (r: ReturnType<typeof prezzoPezzo>) => {
  if ('problema' in r) throw new Error(r.problema);
  return r as Riga;
};

describe('price per square metre', () => {
  it('taglio termico 400 €/m², 1200 × 1450 = 1,74 m² = € 696,00', () => {
    expect(areaMq(1200, 1450)).toBeCloseTo(1.74);
    const r = riga(prezzoPezzo({ larghezzaMm: 1200, altezzaMm: 1450, quantita: 6, tipo: 'taglio_termico', sovrapprezzi: [] }, cfg));
    expect(r.prezzoUnitarioCents).toBe(69600);
    expect(r.totaleCents).toBe(6 * 69600);
    expect(r.descrizione).toBe('Taglio termico 1200 × 1450 mm');
  });

  it('adds surcharges per m², per piece and in percent of the base', () => {
    const r = riga(prezzoPezzo({ larghezzaMm: 1200, altezzaMm: 1450, quantita: 1, tipo: 'taglio_termico', sovrapprezzi: ['color_legno', 'maniglia', 'urgente'] }, cfg));
    // 696,00 + 1,74 × 50 = 87,00 + 25,00 + 10% of 696,00 = 69,60
    expect(r.prezzoUnitarioCents).toBe(69600 + 8700 + 2500 + 6960);
    expect(r.descrizione).toBe('Taglio termico 1200 × 1450 mm, color legno, maniglia di design, urgente');
  });

  it('rounds the area price half up to the cent', () => {
    // 333 × 333 mm = 0,110889 m² × 400 € = 44,3556 € → 44,36
    expect(riga(prezzoPezzo({ larghezzaMm: 333, altezzaMm: 333, quantita: 1, tipo: 'taglio_termico', sovrapprezzi: [] }, cfg)).prezzoUnitarioCents).toBe(4436);
  });

  it('applies the minimum area when set', () => {
    const r = riga(prezzoPezzo({ larghezzaMm: 500, altezzaMm: 500, quantita: 1, tipo: 'taglio_termico', sovrapprezzi: [] }, { ...cfg, minimoMq: 1 }));
    expect(r.prezzoUnitarioCents).toBe(40000);
  });

  it('never guesses a price that is still to be asked', () => {
    expect(prezzoPezzo({ larghezzaMm: 1000, altezzaMm: 1000, quantita: 1, tipo: 'taglio_termico', sovrapprezzi: ['color_legno'] }, base))
      .toEqual({ problema: 'daChiedere', id: 'color_legno', nome: 'Color legno' });
    expect(prezzoPezzo({ larghezzaMm: 1000, altezzaMm: 1000, quantita: 1, tipo: 'pvc', sovrapprezzi: [] }, cfg)).toEqual({ problema: 'tipo', id: 'pvc' });
    expect(rigaFissa('motore', 6, cfg)).toEqual({ problema: 'daChiedere', id: 'motore', nome: 'Motore tapparella' });
  });
});

describe('fixed items and totals', () => {
  it('fixed item from config or typed by hand', () => {
    expect(rigaFissa('cassonetto', 6, cfg)).toEqual({ descrizione: 'Cassonetto', quantita: 6, prezzoUnitarioCents: 12000, totaleCents: 72000 });
    expect(riga(rigaFissa('motore', 6, cfg, 18000)).totaleCents).toBe(108000);
  });

  it('VAT on the discounted total', () => {
    const righe: Riga[] = [
      { descrizione: 'a', quantita: 1, prezzoUnitarioCents: 100000, totaleCents: 100000 },
      { descrizione: 'b', quantita: 1, prezzoUnitarioCents: 33333, totaleCents: 33333 },
    ];
    expect(totali(righe, 3333, 1000)).toEqual({ imponibileCents: 130000, scontoCents: 3333, ivaCents: 13000, totaleCents: 143000 });
    expect(totali(righe, 999999999, 2200).imponibileCents).toBe(0);
  });
});

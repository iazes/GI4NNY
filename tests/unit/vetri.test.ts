import { describe, expect, it } from 'vitest';
import { calcolaVetri, rigaOrdine, type GlassResult } from '../../src/lib/calc/vetri';
import type { GlassCalcConfig, GlassProfile } from '../../src/lib/config/types';
import example from '../../config/gi4nny.config.example.json';

const rules = example.glassCalc as unknown as GlassCalcConfig;
const profilo: GlassProfile = {
  id: 't', nome: 'Test', telaio: { latoMm: 50, sopraMm: 50, sottoMm: 30 }, anta: { latoMm: 60, sopraMm: 60, sottoMm: 60 },
};
const ok = (r: ReturnType<typeof calcolaVetri>) => {
  if ('error' in r) throw new Error(r.error);
  return r as GlassResult;
};

describe('glass sizes (father’s method)', () => {
  it('two sashes, 1200 × 1450, worked out by hand', () => {
    // width: 1200 − 50 − 50 = 1100; (1100 + 12 − 7) ÷ 2 = 552.5 → 552; 552 − 60 − 60 − 10 = 422
    // height: 1450 − 50 − 30 = 1370; + 12 = 1382; 1382 − 60 − 60 − 10 = 1252
    const r = ok(calcolaVetri({ larghezzaMm: 1200, altezzaMm: 1450, ante: 2, profilo }, rules));
    expect(r.interno).toEqual({ larghezzaMm: 1100, altezzaMm: 1370 });
    expect(r.anta).toEqual({ larghezzaMm: 552, altezzaMm: 1382 });
    expect(r.vetro).toEqual({ larghezzaMm: 422, altezzaMm: 1252 });
    expect(rigaOrdine(r)).toBe('2 vetri 422 × 1.252 mm');
    expect(r.passiLarghezza[1]).toEqual({ label: 'Larghezza di ogni anta (2 ante)', formula: '(1.100 + 12 − 7) ÷ 2', mm: 552 });
  });

  it('one sash has no centre gap', () => {
    // (1100 + 12) = 1112; glass 1112 − 120 − 10 = 982
    const r = ok(calcolaVetri({ larghezzaMm: 1200, altezzaMm: 1450, ante: 1, profilo }, rules));
    expect(r.anta.larghezzaMm).toBe(1112);
    expect(r.vetro.larghezzaMm).toBe(982);
    expect(rigaOrdine(r, 3)).toBe('3 vetri 982 × 1.252 mm');
  });

  it('three sashes: two centre gaps', () => {
    const r = ok(calcolaVetri({ larghezzaMm: 1800, altezzaMm: 1450, ante: 3, profilo }, rules));
    // (1700 + 12 − 14) ÷ 3 = 566
    expect(r.anta.larghezzaMm).toBe(566);
  });

  it('glass gap per side doubles it; rounding can be set to nearest', () => {
    const r = ok(calcolaVetri({ larghezzaMm: 1200, altezzaMm: 1450, ante: 2, profilo }, { ...rules, ariaVetroPerLato: true, ariaVetroMm: 5, arrotonda: 'vicino' }));
    expect(r.anta.larghezzaMm).toBe(553);
    expect(r.vetro.larghezzaMm).toBe(553 - 120 - 10);
  });

  it('refuses impossible input instead of giving a wrong glass', () => {
    expect(calcolaVetri({ larghezzaMm: 0, altezzaMm: 1450, ante: 2, profilo }, rules)).toEqual({ error: 'misure' });
    expect(calcolaVetri({ larghezzaMm: 1200, altezzaMm: 1450, ante: 0, profilo }, rules)).toEqual({ error: 'ante' });
    expect(calcolaVetri({ larghezzaMm: 250, altezzaMm: 300, ante: 2, profilo }, rules)).toEqual({ error: 'troppoPiccolo' });
  });

  it('the example config marks its profile as to be checked', () => {
    expect(rules.profili[0]!.daVerificare).toBe(true);
  });
});

import { anteDaApertura, ordineVetri, testoOrdine } from '../../src/lib/calc/vetri';

describe('glass order from a measure sheet', () => {
  it('reads the sashes from the opening', () => {
    expect(anteDaApertura('2 ante', 'finestra')).toBe(2);
    expect(anteDaApertura('due ante, anta-ribalta', 'finestra')).toBe(2);
    expect(anteDaApertura('anta-ribalta', 'finestra')).toBe(1);
    expect(anteDaApertura(undefined, 'alzante scorrevole')).toBe(2);
    expect(anteDaApertura(undefined, 'vasistas')).toBe(1);
  });

  it('sums equal sizes and keeps refused rows apart', () => {
    const o = ordineVetri(
      [
        { id: 'a', prodotto: 'finestra', quantita: 2, larghezzaMm: 1200, altezzaMm: 1450, apertura: '2 ante' },
        { id: 'b', prodotto: 'finestra', quantita: 1, larghezzaMm: 1200, altezzaMm: 1450, apertura: 'due ante' },
        { id: 'c', prodotto: 'finestra', quantita: 1, larghezzaMm: 1200, altezzaMm: 1450 },
        { id: 'd', prodotto: 'finestra', quantita: 1, larghezzaMm: 200, altezzaMm: 200 },
      ],
      rules,
      profilo,
    );
    expect(o.righe).toEqual([
      { pezzi: 1, larghezzaMm: 982, altezzaMm: 1252 },
      { pezzi: 6, larghezzaMm: 422, altezzaMm: 1252 },
    ]);
    expect(o.scartate).toEqual(['d']);
    expect(testoOrdine(o.righe, 'Vetri:')).toBe('Vetri:\n1 × 982 × 1.252 mm\n6 × 422 × 1.252 mm');
  });
});

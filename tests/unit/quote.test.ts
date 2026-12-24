import { describe, expect, it } from 'vitest';
import { aggiungiFissa, daScheda, duplica, nextNumero, ricalcola, cambiaVoce } from '../../src/lib/quote/quote';
import { defaults } from '../../src/lib/config/defaults';
import { buildDemoData } from '../../src/lib/demo/demo';
import { totali } from '../../src/lib/store/queries';
import type { Config } from '../../src/lib/config/types';
import type { Preventivo } from '../../src/lib/store/models';

const NOW = new Date(2026, 11, 14, 10);
const STAMP = '2026-12-14T10:00:00';
const d = buildDemoData(NOW);
const cfg: Config = {
  ...defaults,
  pricing: {
    ...defaults.pricing,
    sovrapprezzi: [{ id: 'color_legno', nome: 'Color legno', tipo: 'mq', cents: 5000 }],
    vociFisse: defaults.pricing.vociFisse.map((v) => (v.id === 'cassonetto' ? { ...v, cents: 12000 } : v)),
  },
};

describe('quote numbers', () => {
  it('continues the year, any separator', () => {
    expect(nextNumero('{YYYY}-{NNN}', ['2026/042', '2026/043', '2025-099'], NOW)).toBe('2026-044');
    expect(nextNumero('{YYYY}-{NNN}', [], NOW)).toBe('2026-001');
    expect(nextNumero('P{NN}/{YYYY}', ['P07/2026'], NOW)).toBe('P08/2026');
  });
});

describe('quote from a measure sheet', () => {
  const s = d.schede.find((x) => x.id === 's01')!;
  const p = daScheda(s, d, cfg, NOW, STAMP);

  it('one row per measure, priced per m², labour included', () => {
    expect(p.voci).toHaveLength(s.righe.length);
    // 1200 × 1450 = 1,74 m² × 400 € = 696,00 €
    expect(p.voci[0]).toMatchObject({ quantita: 2, prezzoUnitarioCents: 69600, rigaMisuraId: s.righe[0]!.id });
    expect(p.voci[0]!.descrizione).toBe('Finestra taglio termico 1200 × 1450 mm');
    expect(p.manodopera).toEqual({ modalita: 'inclusa', valore: 0 });
    expect(p.stato).toBe('da_preparare');
    expect(p.numero).toBe('2026-044');
  });

  it('a surcharge changes the price when worked out again', () => {
    const q = cambiaVoce(p, p.voci[0]!.id, (v) => (v.calcolo?.kind === 'mq' ? { ...v, calcolo: { ...v.calcolo, sovrapprezzi: ['color_legno'] } } : v));
    const { preventivo, problems } = ricalcola(q, cfg);
    expect(problems).toEqual([]);
    expect(preventivo.voci[0]!.prezzoUnitarioCents).toBe(69600 + 8700);
  });

  it('a surcharge without a price is reported, not guessed', () => {
    const q = cambiaVoce(p, p.voci[0]!.id, (v) => (v.calcolo?.kind === 'mq' ? { ...v, calcolo: { ...v.calcolo, sovrapprezzi: ['color_legno'] } } : v));
    const { problems } = ricalcola(q, defaults);
    expect(problems).toEqual([{ problema: 'daChiedere', id: 'color_legno', nome: 'Color legno' }]);
  });

  it('fixed items: from config, or typed when the config has none', () => {
    const a = aggiungiFissa(p, 'cassonetto', 6, cfg) as Preventivo;
    expect(a.voci.at(-1)).toMatchObject({ descrizione: 'Cassonetto', quantita: 6, prezzoUnitarioCents: 12000 });
    expect(aggiungiFissa(p, 'motore', 6, cfg)).toEqual({ problema: 'daChiedere', id: 'motore', nome: 'Motore tapparella' });
    const b = aggiungiFissa(p, 'motore', 6, cfg, 18000) as Preventivo;
    expect(totali(b).voci).toBe(totali(p).voci + 6 * 18000);
  });

  it('duplicate: new number, new ids, back to da preparare', () => {
    const sent = { ...p, stato: 'inviato' as const, inviatoIl: STAMP };
    const c = duplica(sent, { ...d, preventivi: [...d.preventivi, p] }, cfg, NOW, STAMP);
    expect(c.numero).toBe('2026-045');
    expect(c.stato).toBe('da_preparare');
    expect(c.inviatoIl).toBeUndefined();
    expect(c.voci.map((v) => v.id)).not.toEqual(p.voci.map((v) => v.id));
  });
});

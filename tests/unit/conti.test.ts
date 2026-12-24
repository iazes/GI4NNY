import { describe, expect, it } from 'vitest';
import { contoLavoro, inAttesaFattura, intervallo, riepilogo, voceDa } from '../../src/lib/calc/conti';
import type { Movimento } from '../../src/lib/store/models';
import example from '../../config/gi4nny.config.example.json';

const now = new Date(2026, 11, 16, 15); // Wednesday 16 December 2026
let k = 0;
const m = (tipo: Movimento['tipo'], data: string, cents: number | undefined, voce: string, extra: Partial<Movimento> = {}): Movimento => ({
  id: `m${k++}`, createdAt: data, updatedAt: data, tipo, data, importoCents: cents, voce, ...extra,
});
const list: Movimento[] = [
  m('entrata', '2026-12-16T10:00:00', 185000, 'Lavori', { lavoroId: 'l1' }),
  m('uscita', '2026-12-16T08:00:00', 8500, 'Carburante'),
  m('uscita', '2026-12-14T09:00:00', 34000, 'Vetri', { lavoroId: 'l1' }),
  m('uscita', '2026-12-15T09:00:00', undefined, 'Materiali', { inAttesaFattura: true, lavoroId: 'l1' }),
  m('uscita', '2026-12-13T09:00:00', 4200, 'Ferramenta'), // Sunday: last week
  m('entrata', '2026-11-30T09:00:00', 98000, 'Lavori'),
  m('uscita', '2026-12-16T11:00:00', 99999, 'Varie', { deletedAt: '2026-12-16T12:00:00' }),
];

describe('ledger', () => {
  it('weeks start on Monday', () => {
    const [a, b] = intervallo('settimana', now);
    expect(a).toEqual(new Date(2026, 11, 14));
    expect(b).toEqual(new Date(2026, 11, 21));
  });

  it('today: income, expenses, balance; deleted rows do not count', () => {
    const r = riepilogo(list, 'oggi', now);
    expect([r.entrateCents, r.usciteCents, r.saldoCents]).toEqual([185000, 8500, 176500]);
  });

  it('this week and this month, by category, with the purchase still to be invoiced', () => {
    const w = riepilogo(list, 'settimana', now);
    expect(w.usciteCents).toBe(8500 + 34000);
    expect(w.senzaImporto).toBe(1);
    expect(w.uscite.map((v) => v.voce)).toEqual(['Vetri', 'Carburante', 'Materiali']);
    const mo = riepilogo(list, 'mese', now);
    expect(mo.usciteCents).toBe(8500 + 34000 + 4200);
    expect(mo.entrateCents).toBe(185000);
    expect(riepilogo(list, 'anno', now).entrateCents).toBe(185000 + 98000);
  });

  it('lists purchases waiting for the invoice and the result of a job', () => {
    expect(inAttesaFattura(list).map((x) => x.voce)).toEqual(['Materiali']);
    expect(contoLavoro(list, 'l1')).toEqual({ entrateCents: 185000, usciteCents: 34000, margineCents: 151000, senzaImporto: 1 });
  });

  it('category from the words said', () => {
    const { alias, vociUscita } = example.ledger;
    expect(voceDa(['ho', 'pagato', 'gasolio'], alias, vociUscita, 'Varie')).toBe('Carburante');
    expect(voceDa(['attrezzi'], alias, vociUscita, 'Varie')).toBe('Attrezzi');
    expect(voceDa(['pizza'], alias, vociUscita, 'Varie')).toBe('Varie');
  });
});

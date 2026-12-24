import raw from './demo-data.json';
import type { Dati } from '../store/models';

/** Moves every ISO date in the demo data so that the anchor Monday becomes `today`. */
export function buildDemoData(today: Date = new Date()): Dati {
  const anchor = new Date(`${raw.anchor}T00:00:00`);
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const shiftDays = Math.round((t.getTime() - anchor.getTime()) / 86_400_000);
  const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;
  const p = (n: number) => String(n).padStart(2, '0');
  const shift = (v: unknown): unknown => {
    if (typeof v === 'string' && iso.test(v)) {
      const d = new Date(v);
      d.setDate(d.getDate() + shiftDays);
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00`;
    }
    if (Array.isArray(v)) return v.map(shift);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shift(x)]));
    return v;
  };
  const { anchor: _anchor, ...rest } = shift(raw) as Record<string, unknown>;
  return rest as unknown as Dati;
}

export const emptyData = (): Dati => ({
  clienti: [], note: [], eventi: [], schede: [], preventivi: [], lavori: [],
  documenti: [], certificazioni: [], daSistemare: [], fornitori: [], movimenti: [],
});

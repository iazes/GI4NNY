// Running totals of income and expenses (SPEC §4.12): today, this week, this month, this year,
// split by category, plus purchases still waiting for their invoice. Pure; amounts in cents.
import type { Id, Movimento } from '../store/models';

export type Periodo = 'oggi' | 'settimana' | 'mese' | 'anno';
export const PERIODI: Periodo[] = ['oggi', 'settimana', 'mese', 'anno'];

/** [start, end) of the period that contains `now`. Weeks start on Monday. */
export function intervallo(p: Periodo, now: Date): [Date, Date] {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  switch (p) {
    case 'oggi':
      return [new Date(y, m, d), new Date(y, m, d + 1)];
    case 'settimana': {
      const back = (now.getDay() + 6) % 7;
      return [new Date(y, m, d - back), new Date(y, m, d - back + 7)];
    }
    case 'mese':
      return [new Date(y, m, 1), new Date(y, m + 1, 1)];
    case 'anno':
      return [new Date(y, 0, 1), new Date(y + 1, 0, 1)];
  }
}

const live = (list: Movimento[]) => list.filter((x) => !x.deletedAt);

export interface PerVoce {
  voce: string;
  cents: number;
  quanti: number;
}

export interface Riepilogo {
  entrateCents: number;
  usciteCents: number;
  /** entrate − uscite */
  saldoCents: number;
  entrate: PerVoce[];
  uscite: PerVoce[];
  /** Purchases in this period with no amount yet. */
  senzaImporto: number;
}

function byVoce(list: Movimento[]): PerVoce[] {
  const map = new Map<string, PerVoce>();
  for (const x of list) {
    const v = map.get(x.voce) ?? { voce: x.voce, cents: 0, quanti: 0 };
    v.cents += x.importoCents ?? 0;
    v.quanti += 1;
    map.set(x.voce, v);
  }
  return [...map.values()].sort((a, b) => b.cents - a.cents);
}

export function riepilogo(movimenti: Movimento[], p: Periodo, now: Date): Riepilogo {
  const [from, to] = intervallo(p, now);
  const inside = live(movimenti).filter((x) => {
    const t = new Date(x.data).getTime();
    return t >= from.getTime() && t < to.getTime();
  });
  const entrate = inside.filter((x) => x.tipo === 'entrata');
  const uscite = inside.filter((x) => x.tipo === 'uscita');
  const sum = (l: Movimento[]) => l.reduce((s, x) => s + (x.importoCents ?? 0), 0);
  const e = sum(entrate);
  const u = sum(uscite);
  return {
    entrateCents: e,
    usciteCents: u,
    saldoCents: e - u,
    entrate: byVoce(entrate),
    uscite: byVoce(uscite),
    senzaImporto: inside.filter((x) => x.importoCents === undefined).length,
  };
}

/** Purchases made with a DDT whose invoice has not come yet, oldest first. */
export function inAttesaFattura(movimenti: Movimento[]): Movimento[] {
  return live(movimenti)
    .filter((x) => x.inAttesaFattura)
    .sort((a, b) => a.data.localeCompare(b.data));
}

/** The movements of a period, newest first, for the list under the totals. */
export function elenco(movimenti: Movimento[], p: Periodo, now: Date): Movimento[] {
  const [from, to] = intervallo(p, now);
  return live(movimenti)
    .filter((x) => {
      const t = new Date(x.data).getTime();
      return t >= from.getTime() && t < to.getTime();
    })
    .sort((a, b) => b.data.localeCompare(a.data));
}

/** What a job brought in, what it cost, and the difference. */
export function contoLavoro(movimenti: Movimento[], lavoroId: Id) {
  const list = live(movimenti).filter((x) => x.lavoroId === lavoroId);
  const entrate = list.filter((x) => x.tipo === 'entrata').reduce((s, x) => s + (x.importoCents ?? 0), 0);
  const uscite = list.filter((x) => x.tipo === 'uscita').reduce((s, x) => s + (x.importoCents ?? 0), 0);
  return { entrateCents: entrate, usciteCents: uscite, margineCents: entrate - uscite, senzaImporto: list.filter((x) => x.importoCents === undefined).length };
}

/** Picks the category from the words said: alias first ("gasolio" → Carburante), then a category name. */
export function voceDa(words: string[], alias: Record<string, string>, voci: string[], fallback: string): string {
  const folded = Object.fromEntries(Object.entries(alias).map(([k, v]) => [k.toLowerCase(), v]));
  for (const w of words) if (folded[w]) return folded[w]!;
  for (const w of words) {
    const v = voci.find((x) => x.toLowerCase() === w);
    if (v) return v;
  }
  return fallback;
}

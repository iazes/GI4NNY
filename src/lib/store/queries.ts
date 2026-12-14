// Read-side helpers. Pure functions over `Dati`, so they are easy to test.
import { daysBetween, sameDay, startOfDay } from '../format/date';
import { percentOf } from '../format/money';
import type { Cliente, Dati, Evento, Lavoro, Preventivo, StatoLavoro } from './models';

export const live = <T extends { deletedAt?: string }>(list: T[]) => list.filter((x) => !x.deletedAt);

export const clienteById = (d: Dati, id?: string): Cliente | undefined => d.clienti.find((c) => c.id === id);
export const nomeCliente = (d: Dati, id?: string) => clienteById(d, id)?.nome ?? '';

const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const matches = (haystack: string, needle: string) => {
  const tokens = normalize(needle).split(/\s+/).filter(Boolean);
  const h = normalize(haystack);
  return tokens.every((t) => h.includes(t));
};

export function eventiDelGiorno(d: Dati, day: Date): Evento[] {
  return live(d.eventi)
    .filter((e) => sameDay(new Date(e.inizio), day) && !e.fatto && e.tipo !== 'da_fare')
    .sort((a, b) => a.inizio.localeCompare(b.inizio));
}

/** "Da fare" for today, including the ones that slipped from earlier days. */
export function daFare(d: Dati, now: Date): { evento: Evento; inRitardo: boolean }[] {
  const today = startOfDay(now);
  return live(d.eventi)
    .filter((e) => e.tipo === 'da_fare' && !e.fatto && startOfDay(new Date(e.inizio)) <= today)
    .map((evento) => ({ evento, inRitardo: startOfDay(new Date(evento.inizio)) < today }))
    .sort((a, b) => Number(b.inRitardo) - Number(a.inRitardo) || a.evento.inizio.localeCompare(b.evento.inizio));
}

export function preventiviInAttesa(d: Dati, now: Date): { prev: Preventivo; giorni: number }[] {
  return live(d.preventivi)
    .filter((p) => p.stato === 'inviato' && p.inviatoIl)
    .map((prev) => ({ prev, giorni: daysBetween(new Date(prev.inviatoIl!), now) }))
    .sort((a, b) => b.giorni - a.giorni);
}

export const lavoriProntiSenzaData = (d: Dati): Lavoro[] =>
  live(d.lavori).filter((l) => l.stato === 'pronto_posa' && !l.dataPosa);

export const certificazioniDaRichiedere = (d: Dati) => live(d.certificazioni).filter((c) => c.stato === 'da_richiedere');

export const STATI_LAVORO: StatoLavoro[] = ['da_iniziare', 'in_lavorazione', 'pronto_posa', 'completato'];

export function totali(p: Preventivo) {
  const voci = p.voci.reduce((s, v) => s + Math.round(v.quantita * v.prezzoUnitarioCents), 0);
  const imponibile = Math.max(0, voci + p.manodopera.valore - p.scontoCents);
  const iva = percentOf(imponibile, p.ivaBp);
  return { voci, manodopera: p.manodopera.valore, sconto: p.scontoCents, imponibile, iva, totale: imponibile + iva };
}

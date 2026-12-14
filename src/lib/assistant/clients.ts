// Finds clients by a name said aloud. First the store's own search (`matches`), then a small
// tolerance for dictation mistakes ("Esposto" for "Esposito", "Rosi" for "Rossi").
import { live, matches } from '../store/queries';
import type { Cliente, Dati } from '../store/models';
import { fold } from './text';

/** Edit distance, capped: returns cap + 1 as soon as the words are too different. */
export function distance(a: string, b: string, cap = 2): number {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      best = Math.min(best, v);
    }
    if (best > cap) return cap + 1;
    prev = cur;
  }
  return prev[b.length]!;
}

const words = (s: string) => fold(s).split(/[^\p{L}\d]+/u).filter((w) => w.length > 1);

/** Allowed mistakes for a word of this length: none for short words, 1 up to 6 letters, then 2. */
const tolerance = (w: string) => (w.length < 4 ? 0 : w.length <= 6 ? 1 : 2);

/**
 * Clients whose name matches the query. Exact matches win; if none, near matches by edit distance.
 * Every word of the query must match some word of the name.
 */
export function findClienti(d: Dati, query: string): Cliente[] {
  const q = words(query);
  if (!q.length) return [];
  const all = live(d.clienti);
  const exact = all.filter((c) => matches(c.nome, q.join(' ')));
  if (exact.length) return exact;
  const scored = all
    .map((c) => {
      const name = words(c.nome);
      let total = 0;
      for (const w of q) {
        const best = Math.min(...name.map((n) => (n.startsWith(w) ? 0 : distance(w, n, tolerance(w)))));
        if (best > tolerance(w)) return null;
        total += best;
      }
      return { c, total };
    })
    .filter((x): x is { c: Cliente; total: number } => x !== null)
    .sort((a, b) => a.total - b.total);
  if (!scored.length) return [];
  const best = scored[0]!.total;
  return scored.filter((s) => s.total === best).map((s) => s.c);
}

/** A client named in a longer phrase ("ricordami di chiamare Rossi"): a whole name word of 4+ letters. */
export function clienteInPhrase(d: Dati, foldedWords: string[]): Cliente | undefined {
  const said = new Set(foldedWords);
  const hits = live(d.clienti).filter((c) => words(c.nome).some((w) => w.length >= 4 && said.has(w)));
  return hits.length === 1 ? hits[0] : undefined;
}

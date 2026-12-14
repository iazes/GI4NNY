// Italian text normalization for the on-device assistant. Pure functions, no network, no dictionaries.
// A phrase becomes a list of tokens. Each token keeps the words as they were said (`raw`, for the
// text we show back) and a folded form (`norm`: lowercase, no accents) used for matching.
// Number words become numbers: "mille duecento" -> 1200, "uno e venti" -> 1,20, "nove e mezza" -> 9,5.

export interface Token {
  raw: string;
  norm: string;
  /** Set when the token is a number (digits or words). */
  num?: number;
  /** True when the number has a decimal part ("1,20", "uno e venti"). */
  decimal?: boolean;
  /** True when the number was said in words ("milleduecento"), false for digits. */
  word?: boolean;
}

/** Lowercase and strip accents: "Giovedì" -> "giovedi". */
export const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Longest first, so "diciassette" wins over "sette" and "venti" over "vent".
const PARTS: [string, number][] = (
  [
    ['diciassette', 17], ['diciannove', 19], ['diciotto', 18], ['quattordici', 14], ['quindici', 15],
    ['tredici', 13], ['dodici', 12], ['undici', 11], ['sedici', 16], ['dieci', 10],
    ['novanta', 90], ['ottanta', 80], ['settanta', 70], ['sessanta', 60], ['cinquanta', 50],
    ['quaranta', 40], ['trenta', 30], ['venti', 20],
    ['novant', 90], ['ottant', 80], ['settant', 70], ['sessant', 60], ['cinquant', 50],
    ['quarant', 40], ['trent', 30], ['vent', 20],
    ['quattro', 4], ['cinque', 5], ['sette', 7], ['otto', 8], ['nove', 9], ['zero', 0],
    ['uno', 1], ['due', 2], ['tre', 3], ['sei', 6], ['un', 1],
  ] as [string, number][]
).sort((a, b) => b[0].length - a[0].length);

/**
 * Reads one Italian number word: "milleduecento" -> 1200, "ventitré" -> 23, "duemilacinquecento" -> 2500.
 * Returns null for anything that is not entirely a number ("settembre", "centro", "una").
 */
export function parseNumberWord(word: string): number | null {
  const w = fold(word);
  if (!w || w === 'un') return null; // "un" alone is an article, see tokenize()
  let total = 0;
  let cur = 0;
  let i = 0;
  while (i < w.length) {
    if (w.startsWith('mila', i)) {
      if (cur === 0) return null;
      total += cur * 1000;
      cur = 0;
      i += 4;
      continue;
    }
    if (w.startsWith('mille', i)) {
      if (cur !== 0 || total !== 0) return null;
      total = 1000;
      i += 5;
      continue;
    }
    // "trecentottanta": cento loses its last o before ottanta
    if (w.startsWith('centott', i)) {
      if (cur >= 10) return null;
      cur = (cur || 1) * 100;
      i += 4;
      continue;
    }
    if (w.startsWith('cento', i)) {
      if (cur >= 10) return null;
      cur = (cur || 1) * 100;
      i += 5;
      continue;
    }
    const part = PARTS.find(([p]) => w.startsWith(p, i));
    if (!part) return null;
    // "ventuno": vent + uno. A unit after a unit ("duetre") is not a number.
    if (cur % 100 !== 0 && cur % 10 !== 0 && part[1] < 10) return null;
    cur += part[1];
    i += part[0].length;
  }
  return total + cur;
}

/** Digits as people type or dictate them: "1200", "1.200", "1,20", "9:30" (kept as text). */
function parseDigits(s: string): { num: number; decimal: boolean } | null {
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) return { num: Number(s.replace(/\./g, '')), decimal: false };
  if (/^\d+$/.test(s)) return { num: Number(s), decimal: false };
  if (/^\d+[.,]\d+$/.test(s)) return { num: Number(s.replace(',', '.')), decimal: true };
  return null;
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const numNorm = (n: number) => (Number.isInteger(n) ? String(n) : String(n).replace('.', ','));

/** Splits a phrase into tokens and turns number words into numbers. */
export function tokenize(text: string): Token[] {
  const words = text.match(/\d+(?:[.,:]\d+)*|[\p{L}]+/gu) ?? [];
  const base: Token[] = words.map((raw) => {
    const norm = fold(raw);
    const d = /^\d/.test(raw) && !raw.includes(':') ? parseDigits(raw) : null;
    if (d) return { raw, norm: numNorm(d.num), num: d.num, decimal: d.decimal };
    const n = parseNumberWord(raw);
    if (n !== null) return { raw, norm: String(n), num: n, word: true };
    return { raw, norm };
  });

  // "un metro", "una finestra e mezza": the article counts as 1 only before a unit of measure.
  for (let i = 0; i < base.length - 1; i++) {
    const t = base[i]!;
    if ((t.norm === 'un' || t.norm === 'una') && /^metr[oi]$/.test(base[i + 1]!.norm)) {
      base[i] = { ...t, norm: '1', num: 1, word: true };
    }
  }

  // Joins number words said apart: "mille" + "quattrocento" + "cinquanta" = 1450, "cento" + "venti" = 120.
  // Only words: digits ("333 123") are already what the person meant.
  const joined: Token[] = [];
  for (const t of base) {
    const prev = joined[joined.length - 1];
    if (prev?.word && t.word && prev.num !== undefined && t.num !== undefined && t.num > 0) {
      const place = 10 ** String(t.num).length;
      if (prev.num > t.num && prev.num % place === 0) {
        const v = prev.num + t.num;
        joined[joined.length - 1] = { raw: `${prev.raw} ${t.raw}`, norm: String(v), num: v, word: true };
        continue;
      }
    }
    joined.push({ ...t });
  }

  // "uno e venti" -> 1,20 (metres or hours and minutes); "settantotto e mezzo" -> 78,5.
  const out: Token[] = [];
  for (let i = 0; i < joined.length; i++) {
    const a = joined[i]!;
    // "un metro e venti" -> 1,20 metri
    const unit = joined[i + 1];
    if (a.num !== undefined && Number.isInteger(a.num) && a.num < 10 && unit && /^metr[oi]$/.test(unit.norm) && joined[i + 2]?.norm === 'e') {
      const c = joined[i + 3];
      const half = c?.norm === 'mezzo';
      if (half || (c?.num !== undefined && !c.decimal && c.num >= 1 && c.num <= 99)) {
        const v = half ? a.num + 0.5 : a.num + c!.num! / 100;
        out.push({ raw: `${a.raw} ${unit.raw} e ${c!.raw}`, norm: half ? numNorm(v) : `${a.num},${pad2(c!.num!)}`, num: v, decimal: true }, { raw: unit.raw, norm: 'metri' });
        i += 3;
        continue;
      }
    }
    const e = joined[i + 1];
    const b = joined[i + 2];
    if (a.num !== undefined && !a.decimal && Number.isInteger(a.num) && e?.norm === 'e' && b) {
      if (b.norm === 'mezzo' || b.norm === 'mezza') {
        const v = a.num + 0.5;
        out.push({ raw: `${a.raw} e ${b.raw}`, norm: numNorm(v), num: v, decimal: true });
        i += 2;
        continue;
      }
      if (a.num >= 1 && a.num <= 9 && b.num !== undefined && !b.decimal && b.num >= 1 && b.num <= 99) {
        out.push({ raw: `${a.raw} e ${b.raw}`, norm: `${a.num},${pad2(b.num)}`, num: a.num + b.num / 100, decimal: true });
        i += 2;
        continue;
      }
    }
    out.push(a);
  }
  return out;
}

/** The folded text of the tokens, numbers as digits: "fissa sopralluogo da rossi giovedi alle 9". */
export const normText = (tokens: Token[]) => tokens.map((t) => t.norm).join(' ');

/**
 * Finds a phrase (already folded, words separated by spaces) as whole words among the tokens.
 * Returns the index of the first token and the number of tokens, or null.
 */
export function findPhrase(tokens: Token[], phrase: string, used?: Set<number>): { start: number; length: number } | null {
  const words = fold(phrase).split(/[^\p{L}\d,]+/u).filter(Boolean);
  if (!words.length) return null;
  outer: for (let i = 0; i + words.length <= tokens.length; i++) {
    for (let j = 0; j < words.length; j++) {
      if (used?.has(i + j) || tokens[i + j]!.norm !== words[j]) continue outer;
    }
    return { start: i, length: words.length };
  }
  return null;
}

/** First letter of each word upper case, for names: "mario rossi" -> "Mario Rossi". */
export const titleCase = (s: string) => s.replace(/(^|[\s'’-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());

/** First letter upper case: "chiamare il vetraio" -> "Chiamare il vetraio". */
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

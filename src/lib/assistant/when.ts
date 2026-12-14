// Dates and times said in Italian, relative to "now": "domani", "dopodomani", "giovedì", "il 18",
// "tra 3 giorni", "alle nove", "alle 15 e 30", "alle tre del pomeriggio", "stasera".
// Work rule (DECISIONS D23): an hour from 1 to 6 with no "mattina" is afternoon ("alle tre" = 15:00).
import type { Token } from './text';

export interface When {
  /** Day at midnight, if a day was said. */
  day?: Date;
  time?: { h: number; m: number };
  /** Indexes of the tokens that were read as date or time. */
  used: Set<number>;
}

const WEEKDAYS = ['domenica', 'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato'];
const MONTHS = [
  'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre',
];
const TIME_LEAD = new Set(['alle', 'ore', 'dalle', 'delle', 'verso', 'per']);
const MORNING = new Set(['mattina', 'mattino']);
const AFTERNOON = new Set(['pomeriggio', 'sera']);

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const plusDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Hour and minutes from one token: 9, "9:30", 9,30 (from "nove e trenta"), 9,5 (from "nove e mezza"). */
function readTime(t: Token): { h: number; m: number } | null {
  const colon = t.norm.match(/^(\d{1,2})[:.](\d{2})$/);
  if (colon) return { h: Number(colon[1]), m: Number(colon[2]) };
  if (t.num === undefined) return null;
  if (!t.decimal) return Number.isInteger(t.num) && t.num >= 0 && t.num <= 24 ? { h: t.num, m: 0 } : null;
  const [hs = '', ms = ''] = t.norm.split(',');
  const h = Number(hs);
  const m = ms.length === 1 ? Number(ms) * 6 : Number(ms); // ",5" is half an hour
  return h <= 24 && m < 60 ? { h, m } : null;
}

export function parseWhen(tokens: Token[], now: Date): When {
  const used = new Set<number>();
  const today = startOfDay(now);
  let day: Date | undefined;
  let time: { h: number; m: number } | undefined;
  let part: 'morning' | 'afternoon' | undefined;
  const n = (i: number) => tokens[i]?.norm;

  for (let i = 0; i < tokens.length; i++) {
    const w = tokens[i]!.norm;
    if (w === 'oggi') { day = today; used.add(i); continue; }
    if (w === 'domani') { day = plusDays(today, 1); used.add(i); continue; }
    if (w === 'dopodomani') { day = plusDays(today, 2); used.add(i); continue; }
    if (w === 'domattina') { day = plusDays(today, 1); part = 'morning'; used.add(i); continue; }
    if (w === 'stamattina' || w === 'stamani') { day = today; part = 'morning'; used.add(i); continue; }
    if (w === 'stasera' || w === 'stanotte') { day = today; part = 'afternoon'; used.add(i); continue; }

    const wd = WEEKDAYS.indexOf(w);
    if (wd >= 0) {
      let diff = (wd - today.getDay() + 7) % 7;
      if (diff === 0) diff = 7; // "giovedì" said on a Thursday means next week
      day = plusDays(today, diff);
      used.add(i);
      if (n(i - 1) === 'il' || n(i - 1) === 'di' || n(i - 1) === 'questo' || n(i - 1) === 'per') used.add(i - 1);
      if (n(i + 1) === 'prossimo') used.add(i + 1);
      continue;
    }

    // "tra 3 giorni", "fra una settimana"
    if ((w === 'tra' || w === 'fra') && (n(i + 2) === 'giorni' || n(i + 2) === 'giorno' || n(i + 2) === 'settimane' || n(i + 2) === 'settimana')) {
      const k = tokens[i + 1]?.num ?? (n(i + 1) === 'una' || n(i + 1) === 'un' ? 1 : undefined);
      if (k !== undefined) {
        day = plusDays(today, n(i + 2)!.startsWith('settiman') ? k * 7 : k);
        used.add(i).add(i + 1).add(i + 2);
        i += 2;
        continue;
      }
    }

    // "il 18", "18 dicembre", "il 3 gennaio"
    const t = tokens[i]!;
    const month = MONTHS.indexOf(n(i + 1) ?? '');
    const afterIl = n(i - 1) === 'il' || n(i - 1) === 'per';
    if (t.num !== undefined && !t.decimal && t.num >= 1 && t.num <= 31 && (month >= 0 || afterIl) && !TIME_LEAD.has(n(i - 1) ?? '')) {
      let m = month >= 0 ? month : today.getMonth();
      let y = today.getFullYear();
      let d = new Date(y, m, t.num);
      if (d < today) {
        if (month >= 0) y += 1;
        else m += 1;
        d = new Date(y, m, t.num);
      }
      day = d;
      used.add(i);
      if (afterIl) used.add(i - 1);
      if (month >= 0) used.add(i + 1);
      continue;
    }

    // "alle 9", "alle nove e mezza", "ore 15:30", "per le 8"
    if (TIME_LEAD.has(w)) {
      let j = i + 1;
      if ((w === 'per' || w === 'verso') && n(j) === 'le') j++;
      const tt = tokens[j] ? readTime(tokens[j]!) : null;
      if (tt && (w !== 'per' || n(i + 1) === 'le')) {
        for (let k = i; k <= j; k++) used.add(k);
        // "alle 15 e 30", "alle 10 e mezza", "alle 9 e un quarto"
        if (n(j + 1) === 'e') {
          const mt = tokens[j + 2];
          if (mt?.norm === 'mezza' || mt?.norm === 'mezzo') { tt.m = 30; used.add(j + 1).add(j + 2); }
          else if (mt?.norm === 'un' && n(j + 3) === 'quarto') { tt.m = 15; used.add(j + 1).add(j + 2).add(j + 3); }
          else if (mt?.num !== undefined && !mt.decimal && mt.num < 60) { tt.m = mt.num; used.add(j + 1).add(j + 2); }
        }
        time = tt;
        i = j;
        continue;
      }
    }
    if (/^\d{1,2}:\d{2}$/.test(w)) {
      time = readTime(t) ?? undefined;
      used.add(i);
      continue;
    }

    // "di mattina", "del pomeriggio", "di sera", "la mattina"
    if (MORNING.has(w) || AFTERNOON.has(w)) {
      part = MORNING.has(w) ? 'morning' : 'afternoon';
      used.add(i);
      if (['di', 'del', 'della', 'la', 'il', 'nel', 'in'].includes(n(i - 1) ?? '')) used.add(i - 1);
    }
  }

  if (time) {
    if (part === 'afternoon' && time.h < 12) time.h += 12;
    else if (!part && time.h >= 1 && time.h <= 6) time.h += 12;
    if (time.h === 24) time.h = 0;
  } else if (part && day) {
    time = part === 'morning' ? { h: 8, m: 0 } : { h: 18, m: 0 };
  }

  // A time without a day: today if still ahead, else tomorrow.
  if (time && !day) {
    const at = new Date(today.getFullYear(), today.getMonth(), today.getDate(), time.h, time.m);
    day = at > now ? today : plusDays(today, 1);
  }
  return { day, time, used };
}

/** Joins a day and an optional time into a Date. */
export function atTime(day: Date, time?: { h: number; m: number }): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), time?.h ?? 0, time?.m ?? 0);
}

/** Local ISO without zone, like the store uses: "2026-12-17T09:00:00". */
export function toLocalIso(d: Date): string {
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00`;
}

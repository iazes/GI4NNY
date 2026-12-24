// The words that trigger each thing the assistant can do. They live in the configuration
// (assistant.vocabulary in config/gi4nny.config.example.json, plus profile.vocabulary for the trade),
// so each user can add the way he talks without touching code.
import { fold } from './text';

/** Everything the assistant understands. The order is the priority when a phrase matches two. */
export const INTENTS = [
  'aiuto',
  'vetri',
  'daPortare',
  'conti',
  'fatturaArrivata',
  'incasso',
  'spesa',
  'nuovoCliente',
  'promemoria',
  'misura',
  'appuntamento',
  'chiama',
  'naviga',
  'preventiviInAttesa',
  'lavoriSenzaData',
  'certificazioni',
  'daSistemare',
  'agenda',
  'cercaCliente',
] as const;
export type IntentName = (typeof INTENTS)[number];

export interface Vocabulary {
  /** Trigger phrases per intent, folded (lowercase, no accents), longest first. */
  intents: Record<IntentName, string[]>;
  /** Words dropped when reading a client name or a reminder ("il", "signora", "cliente"). */
  stopWords: Set<string>;
  /** Product names of the trade, folded, longest first, with spoken aliases mapped to the product. */
  products: { say: string; product: string }[];
  /** Event types the trade uses: spoken word -> type key. */
  eventWords: { say: string; tipo: string }[];
}

type Lists = Record<string, unknown>;

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const byLength = (a: string, b: string) => b.length - a.length;

/** Simple Italian plural, so "finestra" also matches "finestre" and "scuretto" matches "scuretti". */
function plural(word: string): string {
  const parts = word.split(' ');
  const first = parts[0]!;
  const p = first.endsWith('a') ? `${first.slice(0, -1)}e` : /[oe]$/.test(first) ? `${first.slice(0, -1)}i` : first;
  return [p, ...parts.slice(1)].join(' ');
}

export function buildVocabulary(
  base: Lists | undefined,
  profile: {
    vocabulary?: Lists;
    products?: string[];
    productAliases?: Record<string, string>;
    eventTypes?: Record<string, string>;
    eventAliases?: Record<string, string>;
  },
): Vocabulary {
  const intents = {} as Record<IntentName, string[]>;
  for (const name of INTENTS) {
    const all = [...strings(base?.[name]), ...strings(profile.vocabulary?.[name])].map(fold).filter(Boolean);
    intents[name] = [...new Set(all)].sort(byLength);
  }
  const stopWords = new Set([...strings(base?.stopWords), ...strings(profile.vocabulary?.stopWords)].map(fold));

  const products: { say: string; product: string }[] = [];
  for (const p of profile.products ?? []) {
    products.push({ say: fold(p), product: p }, { say: fold(plural(p)), product: p });
  }
  for (const [say, product] of Object.entries(profile.productAliases ?? {})) products.push({ say: fold(say), product });
  products.sort((a, b) => byLength(a.say, b.say));

  const eventWords: { say: string; tipo: string }[] = [];
  for (const [tipo, label] of Object.entries(profile.eventTypes ?? {})) {
    if (tipo === 'da_fare' || tipo === 'scadenza') continue;
    eventWords.push({ say: fold(tipo), tipo }, { say: fold(label), tipo }, { say: fold(plural(label)), tipo });
  }
  for (const [say, tipo] of Object.entries(profile.eventAliases ?? {})) eventWords.push({ say: fold(say), tipo });
  eventWords.sort((a, b) => byLength(a.say, b.say));

  return { intents, stopWords, products, eventWords };
}

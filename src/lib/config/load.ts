// Load order, later wins: defaults -> bundled profile -> user overrides. Secrets are never merged here.
import generico from '../../../config/profiles/generico.json';
import infissi from '../../../config/profiles/infissi.json';
import { defaults } from './defaults';
import type { Config } from './types';
import { validateConfig, type Validation } from './validate';

export interface Profile {
  id: string;
  label: string;
  products: string[];
  openings: string[];
  materials: string[];
  glass: string[];
  accessories: string[];
  jobTypes: string[];
  eventTypes: Record<string, string>;
  /** Extra assistant phrases for this trade, added to assistant.vocabulary. */
  vocabulary?: Record<string, unknown>;
  /** Spoken names of products: "portone" -> "portoncino". */
  productAliases?: Record<string, string>;
  /** Spoken words for event types: "misure" -> "sopralluogo". */
  eventAliases?: Record<string, string>;
  [key: string]: unknown;
}

export const profiles: Profile[] = [infissi, generico] as unknown as Profile[];
export const profileById = (id: string) => profiles.find((p) => p.id === id) ?? profiles[0]!;

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v);

/** Deep merge: objects merge key by key, arrays and scalars are replaced. */
export function merge<T>(base: T, over: unknown): T {
  if (!isObj(base) || !isObj(over)) return (over === undefined ? base : over) as T;
  const out: Json = { ...base };
  for (const [k, v] of Object.entries(over)) out[k] = k in base ? merge((base as Json)[k], v) : v;
  return out as T;
}

export interface Loaded {
  config: Config;
  validation: Validation;
}

/** Merges the overrides over the defaults. Invalid overrides are reported and the previous config is kept. */
export function buildConfig(overrides: unknown, fallback: Config = defaults): Loaded {
  const merged = merge(defaults, overrides);
  const validation = validateConfig(merged);
  return { config: validation.ok ? merged : fallback, validation };
}

/** Parses text imported by the user ("Importa configurazione"). */
export function parseImported(text: string, fallback: Config): Loaded {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { config: fallback, validation: { ok: false, errors: ['Il file non è una configurazione leggibile.'] } };
  }
  return buildConfig(parsed, fallback);
}

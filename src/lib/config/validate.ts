// Hand-written validation (no schema library on purpose). Messages are Italian and say what to fix.
import type { Config } from './types';

type Rule =
  | { t: 'string'; oneOf?: string[]; nonEmpty?: boolean }
  | { t: 'number'; min?: number; max?: number; int?: boolean }
  | { t: 'boolean' }
  | { t: 'array'; of?: 'string' | 'number'; min?: number }
  | { t: 'object'; fields?: Record<string, Rule> }
  | { t: 'any' };

const s = (o: Partial<Extract<Rule, { t: 'string' }>> = {}): Rule => ({ t: 'string', ...o });
const n = (o: Partial<Extract<Rule, { t: 'number' }>> = {}): Rule => ({ t: 'number', ...o });
const b: Rule = { t: 'boolean' };
const arr = (o: Partial<Extract<Rule, { t: 'array' }>> = {}): Rule => ({ t: 'array', ...o });
const obj = (fields?: Record<string, Rule>): Rule => ({ t: 'object', fields });

const SCHEMA = obj({
  configVersion: n({ min: 1, max: 1, int: true }),
  profile: s({ nonEmpty: true }),
  user: obj({ name: s(), callMe: s(), locale: s({ nonEmpty: true }), timezone: s({ nonEmpty: true }) }),
  assistant: obj({
    displayName: s({ nonEmpty: true }), spokenName: s(), speakReplies: b,
    speechRate: n({ min: 0.5, max: 2 }), micMode: s({ oneOf: ['hold', 'tap'] }),
    silenceTimeoutMs: n({ min: 500, max: 10000, int: true }), promptFile: s(),
    maxToolRounds: n({ min: 1, max: 12, int: true }), memoryTurns: n({ min: 0, max: 40, int: true }),
  }),
  ai: obj({
    enabled: b, provider: s({ oneOf: ['anthropic'] }), model: s({ nonEmpty: true }), visionModel: s({ nonEmpty: true }),
    maxTokens: n({ min: 100, max: 8000, int: true }), timeoutMs: n({ min: 3000, max: 120000, int: true }),
    monthlyTokenSoftLimit: n({ min: 0, int: true }),
  }),
  security: obj({
    lockOnOpen: b, relockAfterMinutes: n({ min: 0, max: 60 }), flagSecure: b, allowAppPinFallback: b,
  }),
  ui: obj({
    theme: s({ oneOf: ['system', 'light', 'dark'] }), textScale: n({ min: 0.8, max: 1.6 }),
    tabs: arr({ of: 'string', min: 1 }), labels: obj(),
  }),
  modules: obj(),
  units: obj({ lengthInput: arr({ of: 'string', min: 1 }), lengthDisplay: s({ oneOf: ['mm', 'cm'] }) }),
  money: obj({
    currency: s({ nonEmpty: true }), vatRatesBp: arr({ of: 'number', min: 1 }), defaultVatBp: n({ min: 0, max: 10000, int: true }),
    laborMode: s({ nonEmpty: true }), laborValue: n({ min: 0 }), rounding: s({ oneOf: ['half-up'] }),
  }),
  quotes: obj({ numberFormat: s({ nonEmpty: true }), validityDays: n({ min: 1, max: 365, int: true }), template: s(), footerNote: s() }),
  reminders: obj({
    quoteSentAfterDays: n({ min: 1, max: 90, int: true }), supplierReplyAfterDays: n({ min: 1, max: 90, int: true }),
    readyWithoutPosaAfterDays: n({ min: 1, max: 90, int: true }), briefingTime: s(), backupEveryDays: n({ min: 1, max: 365, int: true }),
  }),
  business: obj(),
  suppliers: arr(),
});

const TYPE_IT: Record<string, string> = {
  string: 'un testo', number: 'un numero', boolean: 'sì o no', array: 'una lista', object: 'un gruppo di campi',
};

function check(value: unknown, rule: Rule, path: string, errors: string[]) {
  const where = path ? `"${path}"` : 'la configurazione';
  if (rule.t === 'any') return;
  const actual = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  if (actual !== rule.t) {
    errors.push(`Il campo ${where} deve essere ${TYPE_IT[rule.t]}.`);
    return;
  }
  if (rule.t === 'string') {
    const v = value as string;
    if (rule.nonEmpty && !v.trim()) errors.push(`Il campo ${where} non può essere vuoto.`);
    if (rule.oneOf && !rule.oneOf.includes(v)) errors.push(`Il campo ${where} deve essere uno tra: ${rule.oneOf.join(', ')}.`);
  } else if (rule.t === 'number') {
    const v = value as number;
    if (!Number.isFinite(v)) errors.push(`Il campo ${where} deve essere un numero valido.`);
    else {
      if (rule.int && !Number.isInteger(v)) errors.push(`Il campo ${where} deve essere un numero intero.`);
      if (rule.min !== undefined && v < rule.min) errors.push(`Il campo ${where} non può essere minore di ${rule.min}.`);
      if (rule.max !== undefined && v > rule.max) errors.push(`Il campo ${where} non può essere maggiore di ${rule.max}.`);
    }
  } else if (rule.t === 'array') {
    const v = value as unknown[];
    if (rule.min !== undefined && v.length < rule.min) errors.push(`La lista ${where} deve avere almeno ${rule.min} elemento.`);
    if (rule.of) v.forEach((x, i) => { if (typeof x !== rule.of) errors.push(`L'elemento ${i + 1} di ${where} deve essere ${TYPE_IT[rule.of!]}.`); });
  } else if (rule.t === 'object' && rule.fields) {
    for (const [key, sub] of Object.entries(rule.fields)) {
      const v = (value as Record<string, unknown>)[key];
      const p = path ? `${path}.${key}` : key;
      if (v === undefined) errors.push(`Manca il campo "${p}".`);
      else check(v, sub, p, errors);
    }
  }
}

export interface Validation {
  ok: boolean;
  errors: string[];
}

/** Validates a complete configuration (already merged with defaults). */
export function validateConfig(value: unknown): Validation {
  const errors: string[] = [];
  check(value, SCHEMA, '', errors);
  const c = value as Partial<Config>;
  if (!errors.length && c.money && !c.money.vatRatesBp.includes(c.money.defaultVatBp)) {
    errors.push('Il campo "money.defaultVatBp" deve essere una delle aliquote in "money.vatRatesBp".');
  }
  return { ok: errors.length === 0, errors };
}

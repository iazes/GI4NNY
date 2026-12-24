// Schema migrations. MIGRATIONS[i] turns version i+1 into version i+2. Each step is a pure function,
// tested with a fixture. Add a step and bump SCHEMA_VERSION together; never edit a released step.
import type { Dati } from './models';

export const SCHEMA_VERSION = 2;

export type Migration = (data: Record<string, unknown>) => Record<string, unknown>;
export const MIGRATIONS: Migration[] = [
  // v1 → v2 (2026-12-24): income and expenses (SPEC §4.12).
  (d) => ({ ...d, movimenti: Array.isArray(d.movimenti) ? d.movimenti : [] }),
];

const LISTS: (keyof Dati)[] = [
  'clienti', 'note', 'eventi', 'schede', 'preventivi', 'lavori', 'documenti', 'certificazioni', 'daSistemare', 'fornitori', 'movimenti',
];

export class NewerSchemaError extends Error {
  constructor(found: number) {
    super(`The data was written by a newer GI4NNY (schema ${found}).`);
    this.name = 'NewerSchemaError';
  }
}

/** Brings stored data from `from` to `steps.length + 1`, then makes sure every list exists. */
export function migrate(data: unknown, from: number, steps: Migration[] = MIGRATIONS): Dati {
  const target = steps.length + 1;
  if (from > target) throw new NewerSchemaError(from);
  let d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  for (let v = from; v < target; v++) d = steps[v - 1]!(d);
  for (const k of LISTS) if (!Array.isArray(d[k])) d[k] = [];
  return d as unknown as Dati;
}

const PURGE_DAYS = 30;

/** Removes records soft-deleted more than 30 days ago. */
export function purgeDeleted(d: Dati, now: Date): Dati {
  const limit = now.getTime() - PURGE_DAYS * 86_400_000;
  const keep = <T extends { deletedAt?: string }>(list: T[]) =>
    list.filter((x) => !x.deletedAt || new Date(x.deletedAt).getTime() > limit);
  const out = { ...d };
  for (const k of LISTS) (out as Record<string, unknown>)[k] = keep(d[k] as { deletedAt?: string }[]);
  return out;
}

import { describe, expect, it } from 'vitest';
import { migrate, NewerSchemaError, purgeDeleted, SCHEMA_VERSION, type Migration } from '../../src/lib/store/migrations';
import { emptyData } from '../../src/lib/demo/demo';
import { buildDemoData } from '../../src/lib/demo/demo';

// Fixture: how a v1 file looked, and a sample v1 → v2 step (clients' single phone → list of phones).
const v1 = { clienti: [{ id: 'c1', nome: 'Rossi', telefono: '333 1112233' }] };
const toV2: Migration = (d) => ({
  ...d,
  clienti: (d.clienti as { telefono?: string }[]).map(({ telefono, ...c }) => ({ ...c, telefoni: telefono ? [telefono] : [] })),
});

describe('migrations', () => {
  it('runs v1 → v2 and fills missing lists', () => {
    const d = migrate(v1, 1, [toV2]);
    expect(d.clienti[0]).toEqual({ id: 'c1', nome: 'Rossi', telefoni: ['333 1112233'] });
    expect(d.eventi).toEqual([]);
    expect(d.fornitori).toEqual([]);
  });

  it('leaves current data alone', () => {
    expect(migrate(v1, SCHEMA_VERSION)).toMatchObject(v1);
  });

  it('refuses data from a newer app instead of breaking it', () => {
    expect(() => migrate(v1, SCHEMA_VERSION + 1)).toThrow(NewerSchemaError);
  });

  it('purges only what was deleted more than 30 days ago', () => {
    const now = new Date(2026, 11, 14);
    const d = { ...emptyData(), note: [
      { id: 'a', createdAt: '', updatedAt: '', testo: 'vecchia', fatta: false, deletedAt: '2026-10-01T10:00:00' },
      { id: 'b', createdAt: '', updatedAt: '', testo: 'recente', fatta: false, deletedAt: '2026-12-10T10:00:00' },
      { id: 'c', createdAt: '', updatedAt: '', testo: 'viva', fatta: false },
    ] };
    expect(purgeDeleted(d, now).note.map((n) => n.id)).toEqual(['b', 'c']);
  });
});

describe('performance', () => {
  it('loads 5 000 records in under 300 ms', async () => {
    const { importKey, newRawKey } = await import('../../src/lib/persist/crypto');
    const { EncryptedFile } = await import('../../src/lib/persist/encrypted-file');
    const { MemoryAdapter } = await import('../../src/lib/persist/memory');
    const demo = buildDemoData(new Date(2026, 11, 14));
    const c0 = demo.clienti[0]!;
    const big = { ...demo, clienti: Array.from({ length: 5000 }, (_, i) => ({ ...c0, id: `c${i}`, nome: `${c0.nome} ${i}` })) };
    const f = new EncryptedFile(new MemoryAdapter(), await importKey(newRawKey()));
    await f.save(big, SCHEMA_VERSION);
    const t = performance.now();
    const loaded = await f.load();
    const d = purgeDeleted(migrate(loaded!.data, loaded!.version), new Date());
    expect(performance.now() - t).toBeLessThan(300);
    expect(d.clienti).toHaveLength(5000);
  });
});

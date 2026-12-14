import { describe, expect, it } from 'vitest';
import { decrypt, encrypt, importKey, newRawKey } from '../../src/lib/persist/crypto';
import { EncryptedFile, FILE, StoreUnreadableError } from '../../src/lib/persist/encrypted-file';
import { MemoryAdapter } from '../../src/lib/persist/memory';

const key = () => importKey(newRawKey());

describe('crypto', () => {
  it('round-trips and never repeats a ciphertext', async () => {
    const k = await key();
    const a = await encrypt(k, '{"nome":"Rossi"}', 1);
    const b = await encrypt(k, '{"nome":"Rossi"}', 1);
    expect(a).not.toBe(b); // fresh IV each time
    expect(a).not.toContain('Rossi');
    expect(await decrypt(k, a)).toEqual({ plain: '{"nome":"Rossi"}', version: 1 });
  });

  it('refuses a wrong key, a changed byte and a changed version', async () => {
    const k = await key();
    const text = await encrypt(k, 'ciao', 1);
    await expect(decrypt(await key(), text)).rejects.toThrow();
    const body = text.slice(-20);
    const flipped = text.slice(0, -20) + (body[0] === 'A' ? 'B' : 'A') + body.slice(1);
    await expect(decrypt(k, flipped)).rejects.toThrow();
    await expect(decrypt(k, text.replace('g4n1.1.', 'g4n1.2.'))).rejects.toThrow();
    await expect(decrypt(k, 'not ours')).rejects.toThrow();
  });

  it('rejects a key of the wrong length', async () => {
    await expect(importKey(btoa('short'))).rejects.toThrow();
  });
});

describe('encrypted file', () => {
  const day1 = new Date(2026, 11, 14, 10);
  const day2 = new Date(2026, 11, 15, 10);

  it('is empty on a fresh install', async () => {
    expect(await new EncryptedFile(new MemoryAdapter(), await key()).load()).toBeNull();
  });

  it('saves atomically and loads back', async () => {
    const fs = new MemoryAdapter();
    const f = new EncryptedFile(fs, await key());
    await f.save({ clienti: [{ id: 'c1' }] }, 1, day1);
    expect(fs.files.has(`${FILE}.tmp`)).toBe(false);
    expect(await f.load()).toEqual({ version: 1, data: { clienti: [{ id: 'c1' }] }, source: FILE });
  });

  it('keeps yesterday as a copy and recovers from it when the file is damaged', async () => {
    const fs = new MemoryAdapter();
    const f = new EncryptedFile(fs, await key());
    await f.save({ n: 1 }, 1, day1);
    await f.save({ n: 2 }, 1, day1); // same day: no new copy
    expect(fs.files.has(`${FILE}.1`)).toBe(false);
    await f.save({ n: 3 }, 1, day2); // new day: yesterday's last state becomes copy 1
    fs.files.set(FILE, fs.files.get(FILE)!.slice(0, -10) + 'AAAAAAAAAA');
    const loaded = await f.load();
    expect(loaded?.data).toEqual({ n: 2 });
    expect(loaded?.source).toBe(`${FILE}.1`);
  });

  it('keeps at most three copies', async () => {
    const fs = new MemoryAdapter();
    const f = new EncryptedFile(fs, await key());
    for (let d = 1; d <= 6; d++) await f.save({ d }, 1, new Date(2026, 11, d, 10));
    expect([...fs.files.keys()].filter((n) => n.startsWith(`${FILE}.`)).sort()).toEqual([`${FILE}.1`, `${FILE}.2`, `${FILE}.3`]);
  });

  it('says so when every copy is unreadable, and does not pretend the store is empty', async () => {
    const fs = new MemoryAdapter();
    fs.files.set(FILE, 'garbage');
    fs.files.set(`${FILE}.1`, 'g4n1.1.AAAA');
    await expect(new EncryptedFile(fs, await key()).load()).rejects.toBeInstanceOf(StoreUnreadableError);
  });
});

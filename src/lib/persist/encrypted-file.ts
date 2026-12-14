// The encrypted store file with atomic writes, daily rotating copies and recovery.
//   store.enc       current file
//   store.enc.tmp   written first, then renamed over store.enc (a crash never leaves half a file)
//   store.enc.1..3  copies of the previous days, newest first
//   store.rotated   day of the last rotation (YYYY-MM-DD, not secret)
import type { FileAdapter } from './adapter';
import { decrypt, encrypt } from './crypto';

export const FILE = 'store.enc';
const TMP = `${FILE}.tmp`;
const COPIES = 3;
const ROTATED = 'store.rotated';
const copy = (n: number) => `${FILE}.${n}`;

export interface Loaded {
  version: number;
  data: unknown;
  /** Which file was used: 'store.enc', or a copy when the current file was damaged. */
  source: string;
}

/** The files exist but none can be read. The app must say so and never overwrite them silently. */
export class StoreUnreadableError extends Error {
  constructor() {
    super('The store and all its copies are unreadable.');
    this.name = 'StoreUnreadableError';
  }
}

const dayOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export class EncryptedFile {
  constructor(
    private fs: FileAdapter,
    private key: CryptoKey,
  ) {}

  /** null on a fresh install (no file at all). */
  async load(): Promise<Loaded | null> {
    let found = false;
    for (const name of [FILE, copy(1), copy(2), copy(3)]) {
      const text = await this.fs.read(name);
      if (text === null) continue;
      found = true;
      try {
        const { plain, version } = await decrypt(this.key, text);
        return { version, data: JSON.parse(plain), source: name };
      } catch {
        /* damaged: try the next copy */
      }
    }
    if (found) throw new StoreUnreadableError();
    return null;
  }

  async save(data: unknown, version: number, now = new Date()): Promise<void> {
    await this.rotate(now);
    const text = await encrypt(this.key, JSON.stringify(data), version);
    await this.fs.write(TMP, text);
    await this.fs.rename(TMP, FILE);
  }

  /** Once a day, before the first write: store.enc → .1 → .2 → .3. */
  private async rotate(now: Date) {
    const today = dayOf(now);
    if ((await this.fs.read(ROTATED)) === today) return;
    const current = await this.fs.read(FILE);
    if (current !== null) {
      for (let n = COPIES; n > 1; n--) {
        const older = await this.fs.read(copy(n - 1));
        if (older !== null) await this.fs.write(copy(n), older);
      }
      await this.fs.write(copy(1), current);
    }
    await this.fs.write(ROTATED, today);
  }
}

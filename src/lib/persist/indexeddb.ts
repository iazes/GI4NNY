// Browser adapter for development and Playwright. One object store, file name → text.
// The phone never uses it: there the data lives in the app's private directory.
import type { FileAdapter } from './adapter';

const DB = 'gi4nny';
const STORE = 'files';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  return open().then(
    (db) =>
      new Promise<T | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req ? req.result : undefined);
        tx.onerror = () => reject(tx.error);
      }),
  );
}

export class IndexedDbAdapter implements FileAdapter {
  async read(name: string) {
    const v = await run<string>('readonly', (s) => s.get(name) as IDBRequest<string>);
    return v ?? null;
  }
  async write(name: string, text: string) { await run('readwrite', (s) => void s.put(text, name)); }
  async rename(from: string, to: string) {
    // One transaction: the move is atomic inside IndexedDB.
    await run('readwrite', (s) => {
      const get = s.get(from);
      get.onsuccess = () => {
        if (get.result === undefined) return;
        s.put(get.result, to);
        s.delete(from);
      };
    });
  }
  async remove(name: string) { await run('readwrite', (s) => void s.delete(name)); }
  async exists(name: string) { return (await this.read(name)) !== null; }
}

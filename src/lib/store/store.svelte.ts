// The app's data: one reactive `Dati`, loaded from the encrypted file and saved 400 ms after each change.
// Screens read `store.dati`; every change goes through `store.commit(next)`.
import { emptyData } from './empty';
import { isNative } from '../native/platform';
import type { EncryptedFile } from '../persist/encrypted-file';
import { StoreUnreadableError } from '../persist/encrypted-file';
import { migrate, purgeDeleted, SCHEMA_VERSION } from './migrations';
import type { Dati } from './models';

export type LoadState = 'loading' | 'ready' | 'error';
/** Why loading failed, so the error screen can say it plainly. */
export type LoadError = 'unreadable' | 'newer' | 'other';

const SAVE_DELAY_MS = 400;

class Store {
  dati = $state<Dati>(emptyData());
  status = $state<LoadState>('loading');
  error = $state<LoadError | null>(null);
  offline = $state(false);
  /** Set when the current file was damaged and a daily copy was used. */
  restoredFrom = $state<string | null>(null);
  /** Dev only: ?state=empty|loading|error|offline forces what the screens show. Nothing is saved then. */
  forced = $state<string | null>(null);

  private file: EncryptedFile | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private saving: Promise<void> = Promise.resolve();
  private watching = false;

  async load(open: () => Promise<EncryptedFile> = defaultOpen) {
    const forced =
      typeof location === 'undefined' ? null : new URLSearchParams(location.hash.split('?')[1] ?? location.search).get('state');
    this.forced = forced;
    this.offline = forced === 'offline' || (typeof navigator !== 'undefined' && navigator.onLine === false);
    this.status = 'loading';
    this.error = null;
    if (forced === 'loading') return;
    if (forced === 'error') return void (this.status = 'error');
    if (forced === 'empty') return void ((this.dati = emptyData()), (this.status = 'ready'));
    try {
      this.file = await open();
      const loaded = await this.file.load();
      if (loaded) {
        this.dati = purgeDeleted(migrate(loaded.data, loaded.version), new Date());
        this.restoredFrom = loaded.source.endsWith('.enc') ? null : loaded.source;
      } else {
        // Fresh install. In a browser (dev, Playwright) start from demo data so every screen has content.
        this.dati = isNative() ? emptyData() : (await import('../demo/demo')).buildDemoData();
      }
      this.status = 'ready';
      this.watch();
    } catch (e) {
      // In a browser whose storage is blocked (a sandboxed preview) show the demo data, unsaved.
      if (!isNative() && !(e instanceof StoreUnreadableError)) {
        this.file = null;
        this.dati = (await import('../demo/demo')).buildDemoData();
        this.status = 'ready';
        return;
      }
      this.file = null; // never overwrite files we could not read
      this.error = e instanceof StoreUnreadableError ? 'unreadable' : e instanceof Error && e.name === 'NewerSchemaError' ? 'newer' : 'other';
      this.status = 'error';
    }
  }

  /** The only way to change data. Saves shortly after. */
  commit(next: Dati) {
    this.dati = next;
    if (this.status !== 'ready' || this.forced || !this.file) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), SAVE_DELAY_MS);
  }

  /** Writes now. Called when the app goes to the background. */
  flush(): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    const file = this.file;
    if (!file) return this.saving;
    const snapshot = $state.snapshot(this.dati);
    this.saving = this.saving.then(() => file.save(snapshot, SCHEMA_VERSION)).catch(() => {
      /* the next change or background event tries again; the data is still in memory */
    });
    return this.saving;
  }

  /** Dev builds: Impostazioni → "Carica dati di prova". */
  async loadDemo() {
    this.commit((await import('../demo/demo')).buildDemoData());
  }

  private watch() {
    if (this.watching || typeof document === 'undefined') return;
    this.watching = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && this.timer) void this.flush();
    });
  }
}

async function defaultOpen() {
  return (await import('../persist')).openStoreFile();
}

export const store = new Store();

// M1: reactive holder fed by the demo adapter. M3 replaces the loading part with the encrypted store.
import { buildDemoData, emptyData } from '../demo/demo';
import type { Dati } from './models';

export type LoadState = 'loading' | 'ready' | 'error';

class Store {
  dati = $state<Dati>(emptyData());
  status = $state<LoadState>('loading');
  offline = $state(false);
  /** Dev only: ?state=empty|loading|error|offline forces what the screens show. */
  forced = $state<string | null>(null);

  async load() {
    const forced =
      typeof location === 'undefined' ? null : new URLSearchParams(location.hash.split('?')[1] ?? location.search).get('state');
    this.forced = forced;
    this.offline = forced === 'offline' || (typeof navigator !== 'undefined' && navigator.onLine === false);
    if (forced === 'loading') return void (this.status = 'loading');
    if (forced === 'error') return void (this.status = 'error');
    this.dati = forced === 'empty' ? emptyData() : buildDemoData();
    this.status = 'ready';
  }
}

export const store = new Store();

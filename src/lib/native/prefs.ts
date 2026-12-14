// Non-secret preferences. Capacitor Preferences on the phone, localStorage in a browser.
// Secrets (API key, PIN hash) never go through here: see secure.ts.
import { Preferences } from '@capacitor/preferences';
import { isNative } from './platform';

export const prefs = {
  async get(key: string): Promise<string | null> {
    if (isNative()) return (await Preferences.get({ key })).value;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  async set(key: string, value: string): Promise<void> {
    if (isNative()) return void (await Preferences.set({ key, value }));
    try {
      localStorage.setItem(key, value);
    } catch {
      /* private mode: ignore, dev only */
    }
  },
  async remove(key: string): Promise<void> {
    if (isNative()) return void (await Preferences.remove({ key }));
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

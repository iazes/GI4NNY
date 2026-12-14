// Secrets live in Android Keystore-backed storage and nowhere else: never in Preferences, the JSON store,
// logs or backups. In a browser (dev only) they stay in memory and vanish on reload.
import { SecureStorage } from '@aparajita/capacitor-secure-storage';
import { isNative } from './platform';

const memory = new Map<string, string>();
let ready: Promise<void> | null = null;

function init(): Promise<void> {
  ready ??= isNative() ? SecureStorage.setKeyPrefix('gi4nny_') : Promise.resolve();
  return ready;
}

export const secure = {
  async get(name: string): Promise<string | null> {
    await init();
    if (!isNative()) return memory.get(name) ?? null;
    const v = await SecureStorage.getItem(name);
    return v ?? null;
  },
  async set(name: string, value: string): Promise<void> {
    await init();
    if (!isNative()) return void memory.set(name, value);
    await SecureStorage.setItem(name, value);
  },
  async remove(name: string): Promise<void> {
    await init();
    if (!isNative()) return void memory.delete(name);
    await SecureStorage.removeItem(name);
  },
  async has(name: string): Promise<boolean> {
    return (await secure.get(name)) !== null;
  },
};

export const SECRET = { aiApiKey: 'ai_api_key', pinHash: 'app_pin' } as const;

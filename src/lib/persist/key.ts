// The store key: 32 random bytes made on first run, kept only in Keystore-backed secure storage.
// In a browser (dev, Playwright) a fixed key is used: that data is demo data and never leaves the PC.
import { isNative } from '../native/platform';
import { secure, SECRET } from '../native/secure';
import { importKey, newRawKey } from './crypto';

const DEV_KEY = 'Z2k0bm55LWRldi1rZXktbm90LWZvci1waG9uZXMhISE='; // "gi4nny-dev-key-not-for-phones!!!"

export async function storeKey(): Promise<CryptoKey> {
  if (!isNative()) return importKey(DEV_KEY);
  let raw = await secure.get(SECRET.storeKey);
  if (!raw) {
    raw = newRawKey();
    await secure.set(SECRET.storeKey, raw);
  }
  return importKey(raw);
}

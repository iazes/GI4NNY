// The store key: 32 random bytes made on first run, kept only in Keystore-backed secure storage.
// In a browser (dev, Playwright) a fixed key is used: that data is demo data and never leaves the PC.
import { isNative } from '../native/platform';
import { secure, SECRET } from '../native/secure';
import { importKey, newRawKey } from './crypto';

// Plain readable text on purpose: it protects nothing and must never look like a real key.
const DEV_KEY_TEXT = 'gi4nny-dev-key-not-for-phones!!!'; // exactly 32 bytes

export async function storeKey(): Promise<CryptoKey> {
  if (!isNative()) return importKey(btoa(DEV_KEY_TEXT));
  let raw = await secure.get(SECRET.storeKey);
  if (!raw) {
    raw = newRawKey();
    await secure.set(SECRET.storeKey, raw);
  }
  return importKey(raw);
}

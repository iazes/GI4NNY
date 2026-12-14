// AES-GCM 256 with WebCrypto. Every write gets a fresh random 96-bit IV. The additional data binds the
// ciphertext to the schema version, so a file can't be decrypted as if it were another version.
// Wire format (text): "g4n1." + schemaVersion + "." + base64(iv ‖ ciphertext+tag).
// The version is readable before decrypting (to pick the migrations) and authenticated by the AAD.

const PREFIX = 'g4n1.';
const enc = new TextEncoder();
const dec = new TextDecoder();

function toB64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function fromB64(b64: string): Uint8Array<ArrayBuffer> {
  const s = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(s.length));
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

export const newRawKey = (): string => toB64(crypto.getRandomValues(new Uint8Array(32)));

export async function importKey(rawB64: string): Promise<CryptoKey> {
  const raw = fromB64(rawB64);
  if (raw.length !== 32) throw new Error('The store key must be 32 bytes.');
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

const aad = (version: number) => enc.encode(`gi4nny:v${version}`);

export async function encrypt(key: CryptoKey, plain: string, version: number): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad(version) }, key, enc.encode(plain)));
  const out = new Uint8Array(iv.length + ct.length);
  out.set(iv);
  out.set(ct, iv.length);
  return `${PREFIX}${version}.${toB64(out)}`;
}

/** Throws when the text is not ours, or was changed (including its version number). */
export async function decrypt(key: CryptoKey, text: string): Promise<{ plain: string; version: number }> {
  const m = /^g4n1\.(\d+)\.([A-Za-z0-9+/=]+)$/.exec(text.trim());
  if (!m) throw new Error('Not a GI4NNY store file.');
  const version = Number(m[1]);
  const bytes = fromB64(m[2]!);
  const iv = bytes.subarray(0, 12);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: aad(version) }, key, bytes.subarray(12));
  return { plain: dec.decode(pt), version };
}

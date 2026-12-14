// App PIN, only for phones that have no screen lock. Stored as a salted PBKDF2 hash in secure storage.
import { SECRET, secure } from './secure';

const ITERATIONS = 600_000;
const toHex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const fromHex = (h: string) => Uint8Array.from(h.match(/../g) ?? [], (x) => parseInt(x, 16));

async function derive(pin: string, salt: Uint8Array, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations }, key, 256);
  return toHex(bits);
}

export const isValidPin = (pin: string) => /^\d{6}$/.test(pin);

/** Returns the string to store: "iterations:salt:hash". */
export async function hashPin(pin: string, iterations = ITERATIONS): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `${iterations}:${toHex(salt)}:${await derive(pin, salt, iterations)}`;
}

export async function verifyPinHash(pin: string, stored: string): Promise<boolean> {
  const [it, salt, hash] = stored.split(':');
  if (!it || !salt || !hash) return false;
  const candidate = await derive(pin, fromHex(salt), Number(it));
  // Constant-time compare so timing does not leak how many characters matched.
  let diff = candidate.length ^ hash.length;
  for (let i = 0; i < candidate.length; i++) diff |= candidate.charCodeAt(i) ^ (hash.charCodeAt(i) || 0);
  return diff === 0;
}

export const pin = {
  has: () => secure.has(SECRET.pinHash),
  async set(value: string) {
    await secure.set(SECRET.pinHash, await hashPin(value));
  },
  async verify(value: string): Promise<boolean> {
    const stored = await secure.get(SECRET.pinHash);
    return stored ? verifyPinHash(value, stored) : false;
  },
  clear: () => secure.remove(SECRET.pinHash),
};

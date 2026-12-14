import { describe, expect, it } from 'vitest';
import { hashPin, isValidPin, verifyPinHash } from '../../src/lib/native/pin';

describe('app PIN', () => {
  it('accepts exactly six digits', () => {
    expect(isValidPin('123456')).toBe(true);
    expect(isValidPin('12345')).toBe(false);
    expect(isValidPin('1234567')).toBe(false);
    expect(isValidPin('12a456')).toBe(false);
  });

  it('stores a salted hash, never the PIN', async () => {
    const a = await hashPin('123456', 1000);
    const b = await hashPin('123456', 1000);
    expect(a).not.toContain('123456');
    expect(a).not.toBe(b); // random salt
  });

  it('verifies the right PIN and rejects the wrong one', async () => {
    const stored = await hashPin('482915', 1000);
    expect(await verifyPinHash('482915', stored)).toBe(true);
    expect(await verifyPinHash('482916', stored)).toBe(false);
    expect(await verifyPinHash('482915', 'rotto')).toBe(false);
  });
});

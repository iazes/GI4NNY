import { describe, expect, it } from 'vitest';
import { testApiKey } from '../../src/lib/assistant/api-key-test';

const reply = (status: number) => (async () => new Response('{}', { status })) as unknown as typeof fetch;

describe('testApiKey', () => {
  it('maps HTTP status to a result', async () => {
    expect(await testApiKey('k', 'm', reply(200))).toBe('ok');
    expect(await testApiKey('k', 'm', reply(401))).toBe('invalid');
    expect(await testApiKey('k', 'm', reply(403))).toBe('forbidden');
    expect(await testApiKey('k', 'm', reply(429))).toBe('limit');
    expect(await testApiKey('k', 'm', reply(529))).toBe('offline');
  });
  it('treats a network failure as offline and never throws', async () => {
    const boom = (async () => { throw new TypeError('network'); }) as unknown as typeof fetch;
    expect(await testApiKey('k', 'm', boom)).toBe('offline');
  });
  it('sends the key only in the x-api-key header', async () => {
    let seen: RequestInit | undefined;
    const spy = (async (_u: string, init: RequestInit) => { seen = init; return new Response('{}', { status: 200 }); }) as unknown as typeof fetch;
    await testApiKey('  sk-test  ', 'm', spy);
    const headers = seen?.headers as Record<string, string>;
    expect(headers['x-api-key']).toBe('sk-test');
    expect(String(seen?.body)).not.toContain('sk-test');
  });
});

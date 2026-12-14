// One tiny request to check that an API key works. M5 builds the real provider; this stays separate on purpose.
// Checked against platform.claude.com/docs/en/api (2026-12-14): recommended anthropic-version is 2026-10-21.
import { isNative } from '../native/platform';

export const ANTHROPIC_VERSION = '2026-10-21';
export const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

export type KeyTest = 'ok' | 'invalid' | 'forbidden' | 'limit' | 'offline';

export async function testApiKey(key: string, model: string, fetchImpl: typeof fetch = fetch): Promise<KeyTest> {
  try {
    const res = await fetchImpl(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key.trim(),
        'anthropic-version': ANTHROPIC_VERSION,
        // Needed only when testing in a desktop browser. The Android app calls through the native HTTP layer.
        ...(isNative() ? {} : { 'anthropic-dangerous-direct-browser-access': 'true' }),
      },
      body: JSON.stringify({ model, max_tokens: 1, messages: [{ role: 'user', content: 'ok' }] }),
    });
    if (res.ok) return 'ok';
    if (res.status === 401) return 'invalid';
    if (res.status === 403) return 'forbidden';
    if (res.status === 429) return 'limit';
    return 'offline';
  } catch {
    return 'offline';
  }
}

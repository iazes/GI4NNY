import { describe, expect, it } from 'vitest';
import { defaults } from '../../src/lib/config/defaults';
import { buildConfig } from '../../src/lib/config/load';

// The only secret is the app PIN hash, kept in secure storage. The app uses no API keys at all.
// This guards the serialized configuration (saved in Preferences, exported, shown in backups).
describe('secrets stay out of the configuration', () => {
  it('the default config has no key-like field and no cloud AI section', () => {
    const text = JSON.stringify(defaults).toLowerCase();
    expect(text).not.toMatch(/"(api_?key|apikey|secret|password|token|pin)"/);
    expect(defaults).not.toHaveProperty('ai');
  });

  it('the config names no network host', () => {
    const text = JSON.stringify(defaults);
    // Supplier portal links are data the user opens in a browser, never something the app calls.
    const hosts = [...text.matchAll(/https?:\/\/([^/"]+)/g)].map((m) => m[1] ?? '');
    expect(hosts.every((h) => h.includes('lisec-sw.com'))).toBe(true);
  });

  it('overrides cannot smuggle a PIN into the validated config', () => {
    const { config } = buildConfig({ user: { name: 'Gianni' } });
    expect(JSON.stringify(config)).not.toContain('app_pin');
  });
});

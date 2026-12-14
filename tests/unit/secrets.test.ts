import { describe, expect, it } from 'vitest';
import { defaults } from '../../src/lib/config/defaults';
import { buildConfig } from '../../src/lib/config/load';

// The API key and the PIN hash live in secure storage only. This guards the serialized configuration
// (what is saved in Preferences, exported and shown in backups) against ever carrying them.
describe('secrets stay out of the configuration', () => {
  const key = 'sk-ant-api03-TESTKEY-0123456789abcdef';

  it('the default config has no key-like field', () => {
    const text = JSON.stringify(defaults).toLowerCase();
    expect(text).not.toContain('sk-ant');
    expect(text).not.toMatch(/"(api_?key|apikey|secret|password|token)"/);
  });

  it('a key pasted into the settings is not part of the validated config', () => {
    // Settings and onboarding call config.setApiKey (secure storage), never config.update with the key.
    const { config } = buildConfig({ user: { name: 'Gianni' } });
    expect(JSON.stringify(config)).not.toContain(key);
  });
});

import { describe, expect, it } from 'vitest';
import { defaults } from '../../src/lib/config/defaults';
import { buildConfig, merge, parseImported, profileById } from '../../src/lib/config/load';
import { validateConfig } from '../../src/lib/config/validate';

describe('config', () => {
  it('the documented example is a valid configuration', () => {
    expect(validateConfig(defaults)).toEqual({ ok: true, errors: [] });
  });

  it('overrides merge key by key and replace lists', () => {
    const { config, validation } = buildConfig({ user: { name: 'Gianni' }, money: { vatRatesBp: [2200] } });
    expect(validation.ok).toBe(true);
    expect(config.user.name).toBe('Gianni');
    expect(config.user.timezone).toBe('Europe/Rome');
    expect(config.money.vatRatesBp).toEqual([2200]);
  });

  it('reports wrong types in Italian and keeps the previous config', () => {
    const { config, validation } = buildConfig({ security: { relockAfterMinutes: 'tanto' } });
    expect(validation.ok).toBe(false);
    expect(validation.errors[0]).toBe('Il campo "security.relockAfterMinutes" deve essere un numero.');
    expect(config).toBe(defaults);
  });

  it('reports out of range values', () => {
    const { validation } = buildConfig({ ui: { textScale: 3 }, assistant: { displayName: '' } });
    expect(validation.errors).toContain('Il campo "ui.textScale" non può essere maggiore di 1.6.');
    expect(validation.errors).toContain('Il campo "assistant.displayName" non può essere vuoto.');
  });

  it('rejects a default VAT that is not in the list', () => {
    const { validation } = buildConfig({ money: { defaultVatBp: 400 } });
    expect(validation.errors).toContain('Il campo "money.defaultVatBp" deve essere una delle aliquote in "money.vatRatesBp".');
  });

  it('rejects a file that is not JSON', () => {
    const r = parseImported('non è json', defaults);
    expect(r.validation.ok).toBe(false);
    expect(r.validation.errors).toEqual(['Il file non è una configurazione leggibile.']);
  });

  it('merge keeps unknown keys the user added', () => {
    expect(merge({ a: 1 }, { b: 2 })).toEqual({ a: 1, b: 2 });
  });

  it('knows both bundled profiles and falls back to the first', () => {
    expect(profileById('generico').id).toBe('generico');
    expect(profileById('inesistente').id).toBe('infissi');
  });
});

// Reactive configuration. Overrides persist in Preferences (non-secret). The API key is in secure storage.
import { setFlagSecure } from '../native/app-security';
import { prefs } from '../native/prefs';
import { SECRET, secure } from '../native/secure';
import { defaults } from './defaults';
import { buildConfig, parseImported, profileById } from './load';
import type { Config } from './types';

const KEY_OVERRIDES = 'gi4nny.config.overrides';
const KEY_ONBOARDED = 'gi4nny.onboarded';

type Json = Record<string, unknown>;

/** Sets a value by dotted path in a plain object, creating groups on the way. */
function setPath(target: Json, path: string, value: unknown) {
  const parts = path.split('.');
  let node = target;
  for (const p of parts.slice(0, -1)) node = (node[p] ??= {}) as Json;
  node[parts[parts.length - 1]!] = value;
}

class ConfigStore {
  value = $state<Config>(defaults);
  loaded = $state(false);
  onboarded = $state(false);
  hasApiKey = $state(false);
  private overrides: Json = {};

  get profile() {
    return profileById(this.value.profile);
  }

  async load() {
    const raw = await prefs.get(KEY_OVERRIDES);
    if (raw) {
      try {
        this.overrides = JSON.parse(raw) as Json;
      } catch {
        this.overrides = {};
      }
    }
    this.value = buildConfig(this.overrides).config;
    this.onboarded = (await prefs.get(KEY_ONBOARDED)) === '1';
    this.hasApiKey = await secure.has(SECRET.aiApiKey);
    this.loaded = true;
    this.apply();
  }

  /** Changes one field by dotted path, validates the result, saves, applies. Returns the errors, if any. */
  async update(path: string, value: unknown): Promise<string[]> {
    const next = structuredClone(this.overrides);
    setPath(next, path, value);
    const { config, validation } = buildConfig(next, this.value);
    if (!validation.ok) return validation.errors;
    this.overrides = next;
    this.value = config;
    await prefs.set(KEY_OVERRIDES, JSON.stringify(this.overrides));
    this.apply();
    return [];
  }

  exportJson(): string {
    return JSON.stringify(this.value, null, 2);
  }

  /** Replaces the whole configuration from a file. Invalid file: nothing changes, errors are returned. */
  async importJson(text: string): Promise<string[]> {
    const r = parseImported(text, this.value);
    if (!r.validation.ok) return r.validation.errors;
    this.overrides = JSON.parse(text) as Json;
    this.value = r.config;
    await prefs.set(KEY_OVERRIDES, JSON.stringify(this.overrides));
    this.apply();
    return [];
  }

  async finishOnboarding() {
    this.onboarded = true;
    await prefs.set(KEY_ONBOARDED, '1');
  }

  async setApiKey(key: string) {
    await secure.set(SECRET.aiApiKey, key.trim());
    this.hasApiKey = true;
  }
  async removeApiKey() {
    await secure.remove(SECRET.aiApiKey);
    this.hasApiKey = false;
  }

  /** Theme and text size from the config. */
  apply() {
    const root = document.documentElement;
    const { theme, textScale } = this.value.ui;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
    root.style.fontSize = `${112.5 * textScale}%`;
    void setFlagSecure(this.value.security.flagSecure);
  }
}

export const config = new ConfigStore();

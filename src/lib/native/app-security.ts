import { registerPlugin } from '@capacitor/core';
import { isNative } from './platform';

interface AppSecurityPlugin {
  setFlagSecure(options: { enabled: boolean }): Promise<{ enabled: boolean }>;
}

const AppSecurity = registerPlugin<AppSecurityPlugin>('AppSecurity');

/** Hides the app in Recents and blocks screenshots (FLAG_SECURE). No-op in a browser. */
export async function setFlagSecure(enabled: boolean): Promise<void> {
  if (!isNative()) return;
  try {
    await AppSecurity.setFlagSecure({ enabled });
  } catch {
    /* the native default (on) stays in force */
  }
}

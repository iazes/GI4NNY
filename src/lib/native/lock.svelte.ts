// App lock. Biometric first, then the device credential, then the app PIN only if the phone has no lock.
import { BiometricAuth, BiometryErrorType, type CheckBiometryResult } from '@aparajita/capacitor-biometric-auth';
import { it } from '../i18n/it';
import { config } from '../config/config.svelte';
import { isNative } from './platform';
import { pin } from './pin';

export type LockMethod = 'device' | 'pin' | 'none';

class Lock {
  /** On the phone the app starts locked, so nothing is visible before start() has decided. */
  locked = $state(isNative());
  busy = $state(false);
  /** Message under the unlock button, plain words. */
  message = $state('');
  method = $state<LockMethod>('none');
  private hiddenAt: number | null = null;
  private started = false;

  /** What can protect this phone right now. */
  async detect(): Promise<LockMethod> {
    if (isNative()) {
      try {
        const r: CheckBiometryResult = await BiometricAuth.checkBiometry();
        if (r.deviceIsSecure) return (this.method = 'device');
      } catch {
        /* fall through to PIN */
      }
    }
    return (this.method = (await pin.has()) ? 'pin' : 'none');
  }

  /** Call once at startup. Locks if the config says so, and watches the background timer. */
  async start() {
    if (this.started) return;
    this.started = true;
    document.addEventListener('visibilitychange', () => this.onVisibility());
    const forced = new URLSearchParams(location.hash.split('?')[1] ?? '').get('lock') === '1';
    // A fresh install has nothing to protect yet: onboarding comes first and sets the lock up.
    const needsLock = forced || (isNative() && config.onboarded && config.value.security.lockOnOpen);
    if (!needsLock) {
      this.locked = false;
    } else {
      this.locked = true;
      await this.detect();
      if (this.method === 'device') void this.unlock();
    }
  }

  private onVisibility() {
    if (!isNative() && !this.locked) return;
    if (document.visibilityState === 'hidden') {
      this.hiddenAt = Date.now();
      return;
    }
    const away = this.hiddenAt ? Date.now() - this.hiddenAt : 0;
    this.hiddenAt = null;
    if (this.locked || !config.onboarded || !config.value.security.lockOnOpen) return;
    if (away >= config.value.security.relockAfterMinutes * 60_000) {
      this.locked = true;
      this.message = '';
      void this.detect().then((m) => m === 'device' && this.unlock());
    }
  }

  /** Opens the system prompt. Returns true when the app is unlocked. */
  async unlock(): Promise<boolean> {
    if (this.busy) return false;
    this.busy = true;
    this.message = '';
    try {
      if (!isNative()) {
        // Browser (dev, tests): no biometrics. A single tap unlocks so screens can be checked.
        this.locked = false;
        return true;
      }
      await BiometricAuth.authenticate({
        reason: it.lock.reason,
        cancelTitle: it.common.cancel,
        allowDeviceCredential: true,
        androidTitle: it.lock.promptTitle,
        androidSubtitle: it.lock.promptSubtitle,
      });
      this.locked = false;
      return true;
    } catch (e) {
      const code = (e as { code?: BiometryErrorType }).code;
      if (code === BiometryErrorType.userCancel || code === BiometryErrorType.appCancel || code === BiometryErrorType.systemCancel) {
        this.message = it.lock.cancelled;
      } else if (code === BiometryErrorType.biometryLockout) {
        this.message = it.lock.lockedOut;
      } else {
        this.message = it.lock.failed;
      }
      return false;
    } finally {
      this.busy = false;
    }
  }

  async unlockWithPin(value: string): Promise<boolean> {
    this.busy = true;
    try {
      const ok = await pin.verify(value);
      if (ok) this.locked = false;
      else this.message = it.lock.wrongPin;
      return ok;
    } finally {
      this.busy = false;
    }
  }

  /** Phone without screen lock and no PIN yet: nothing protects the app. Onboarding explains it. */
  get unprotected() {
    return this.method === 'none';
  }
}

export const lock = new Lock();

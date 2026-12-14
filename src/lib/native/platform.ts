import { Capacitor } from '@capacitor/core';

/** True inside the Android app, false in a browser (dev, Playwright). */
export const isNative = () => Capacitor.isNativePlatform();

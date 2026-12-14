import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.gi4nny',
  appName: 'GI4NNY',
  webDir: 'dist',
  android: { allowMixedContent: false },
  // No network calls from the app: the native HTTP bridge stays off.
  plugins: {
    CapacitorHttp: { enabled: false },
  },
};

export default config;

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: '.artifacts/test-results',
  reporter: 'list',
  use: {
    ...devices['Pixel 7'],
    viewport: { width: 412, height: 915 },
    deviceScaleFactor: 2.625,
    hasTouch: true,
    isMobile: true,
    locale: 'it-IT',
    timezoneId: 'Europe/Rome',
    baseURL: 'http://localhost:4173',
    // Locally the Playwright download may be blocked: set PW_CHANNEL=chrome to use the installed Chrome.
    channel: process.env.PW_CHANNEL || undefined,
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});

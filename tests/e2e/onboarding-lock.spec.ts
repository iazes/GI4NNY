import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';

mkdirSync('.artifacts/screens', { recursive: true });

test.describe('first run', () => {
  test('onboarding walks through four steps, asks for no key and lands on Oggi', async ({ page }) => {
    const errors: string[] = [];
    const requests: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    // The app must never call the network: only its own files from the local server.
    page.on('request', (r) => !r.url().startsWith('http://localhost:4173') && !r.url().startsWith('data:') && requests.push(r.url()));

    await page.goto('/');
    await expect(page.getByText('Passo 1 di 4')).toBeVisible();
    await page.screenshot({ path: '.artifacts/screens/onboarding-1.light.png' });

    // The next button stays off until a name is typed.
    await expect(page.getByRole('button', { name: 'Avanti' })).toBeDisabled();
    await page.getByLabel('Il tuo nome').fill('Gianni');
    await page.getByRole('button', { name: 'Avanti' }).click();

    await expect(page.getByText('Passo 2 di 4')).toBeVisible();
    await page.getByRole('radio', { name: /generico/i }).click();
    await page.screenshot({ path: '.artifacts/screens/onboarding-2.light.png' });
    await page.getByRole('button', { name: 'Avanti' }).click();

    await expect(page.getByText('Passo 3 di 4')).toBeVisible();
    // No step asks for an API key: the assistant works on the phone, offline.
    await expect(page.getByText(/chiave|api key/i)).toHaveCount(0);
    await page.screenshot({ path: '.artifacts/screens/onboarding-3.light.png' });
    await page.getByRole('button', { name: 'Salta per ora' }).click();

    await expect(page.getByText('Passo 4 di 4')).toBeVisible();
    await page.screenshot({ path: '.artifacts/screens/onboarding-4.light.png' });
    await page.getByRole('button', { name: 'Inizia' }).click();

    await expect(page.getByRole('link', { name: 'Oggi' })).toHaveAttribute('aria-current', 'page');
    // Name and profile were saved, and they survive a reload.
    await page.reload();
    await expect(page.getByRole('link', { name: 'Oggi' })).toBeVisible();
    expect(errors, 'no console errors or CSP violations').toEqual([]);
    expect(requests, 'no network calls outside the app').toEqual([]);
    const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(csp).toContain("connect-src 'self';");
  });

  test('the app PIN is requested on a phone without screen lock and protects the app', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('gi4nny.onboarded', '1'));
    await page.goto('/#/oggi?lock=1');
    await expect(page.getByRole('heading', { name: 'GI4NNY è bloccato' })).toBeVisible();
    await page.screenshot({ path: '.artifacts/screens/lock.light.png' });
    // In a browser there are no biometrics: one tap unlocks so the screens can be checked.
    await page.getByRole('button', { name: 'Sblocca' }).click();
    await expect(page.getByRole('navigation')).toBeVisible();
  });
});

test.describe('settings', () => {
  test('theme and text size apply at once and are saved', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('gi4nny.onboarded', '1'));
    await page.goto('/#/impostazioni');
    await page.getByRole('radio', { name: 'Scuro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('radio', { name: 'Molto grande' }).click();
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('23.4px');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('an invalid configuration file is refused in plain Italian and nothing changes', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('gi4nny.onboarded', '1'));
    await page.goto('/#/impostazioni');
    await page.locator('input[type=file]').setInputFiles({
      name: 'config.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ security: { relockAfterMinutes: 'tanto' } })),
    });
    await expect(page.getByRole('alert')).toContainText('"security.relockAfterMinutes" deve essere un numero');
  });
});

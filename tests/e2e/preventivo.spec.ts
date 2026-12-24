import { expect, test } from '@playwright/test';

const NOW = new Date('2026-12-14T09:00:00Z');

test.describe('quote at the client', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('gi4nny.onboarded', '1'));
    await page.clock.setFixedTime(NOW);
  });

  test('from the measure sheet to the PDF, then accepted and a job', async ({ page }) => {
    await page.goto('/#/misure/s01');
    await page.getByRole('button', { name: 'Fai il preventivo' }).click();
    await expect(page.getByRole('heading', { name: 'Preventivo 2026-044' })).toBeVisible();
    await expect(page.getByText('Finestra taglio termico 1200 × 1450 mm')).toBeVisible();
    await expect(page.getByRole('button', { name: /Prezzo di un pezzo € 696,00/ })).toBeVisible();

    // A fixed item without a price in config: the price is typed.
    await page.getByRole('button', { name: 'Cassonetto' }).click();
    await page.getByRole('textbox', { name: 'Prezzo di un pezzo' }).fill('120');
    await page.getByRole('button', { name: 'Aggiungi al preventivo' }).click();
    await expect(page.locator('p.desc', { hasText: 'Cassonetto' })).toHaveCount(1);

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Manda su WhatsApp' }).click();
    expect((await download).suggestedFilename()).toBe('Preventivo-2026-044.pdf');
    await expect(page.getByText('Inviato')).toBeVisible();

    await page.getByRole('button', { name: 'Accettato' }).click();
    await page.getByRole('button', { name: 'Crea il lavoro' }).first().click();
    await expect(page.getByRole('heading', { name: 'Lavoro Mario Rossi' })).toBeVisible();
  });

  test('a row price can be written by hand', async ({ page }) => {
    await page.goto('/#/preventivi/p01');
    await page.getByRole('button', { name: /Prezzo di un pezzo € 680,00/ }).click();
    await page.getByRole('textbox', { name: 'Prezzo di un pezzo' }).fill('700');
    await page.getByRole('button', { name: 'Salva' }).click();
    await expect(page.getByRole('button', { name: /Prezzo di un pezzo € 700,00/ })).toBeVisible();
  });
});

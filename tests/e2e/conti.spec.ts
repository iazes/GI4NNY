import { expect, test } from '@playwright/test';

const NOW = new Date('2026-12-14T09:00:00Z');

test.describe('Conti by hand', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('gi4nny.onboarded', '1'));
    await page.clock.setFixedTime(NOW);
    await page.goto('/#/conti?p=oggi');
  });

  test('write a movement by hand, change it, delete it and undo', async ({ page }) => {
    await page.getByRole('button', { name: 'Segna a mano' }).click();
    const sheet = page.getByRole('dialog');
    await sheet.getByLabel('Importo in euro').fill('12,50');
    await sheet.getByRole('radio', { name: 'Ferramenta' }).click();
    await sheet.getByLabel('Cosa (facoltativo)').fill('Tasselli');
    await sheet.getByRole('button', { name: 'Salva' }).click();
    await expect(page.getByRole('button', { name: /Tasselli/ })).toBeVisible();
    await expect(page.getByText('− € 12,50')).toBeVisible();

    await page.getByRole('button', { name: /Tasselli/ }).click();
    await page.getByRole('dialog').getByLabel('Importo in euro').fill('14');
    await page.getByRole('dialog').getByRole('button', { name: 'Salva' }).click();
    await expect(page.getByText('− € 14,00')).toBeVisible();

    await page.getByRole('button', { name: /Tasselli/ }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Elimina' }).click();
    await expect(page.getByRole('button', { name: /Tasselli/ })).toHaveCount(0);
    await page.getByRole('button', { name: 'Annulla' }).click();
    await expect(page.getByRole('button', { name: /Tasselli/ })).toBeVisible();
  });

  test('an amount is required', async ({ page }) => {
    await page.getByRole('button', { name: 'Segna a mano' }).click();
    await page.getByRole('dialog').getByRole('radio', { name: 'Carburante' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Salva' }).click();
    await expect(page.getByRole('alert')).toHaveText('Scrivi l’importo, per esempio 85,00.');
  });

  test('money still to collect from accepted quotes', async ({ page }) => {
    await page.goto('/#/conti?p=mese');
    await expect(page.getByText('Preventivo 2026/039 · già incassati € 1.200,00')).toBeVisible();
    await expect(page.getByText('€ 2.474,00')).toBeVisible();
  });
});

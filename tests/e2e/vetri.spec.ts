import { expect, test } from '@playwright/test';

const NOW = new Date('2026-12-14T09:00:00Z');

test.describe('glass profiles and order', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('gi4nny.onboarded', '1'));
    await page.clock.setFixedTime(NOW);
  });

  test('real thicknesses replace the example profile and the warning goes away', async ({ page }) => {
    await page.goto('/#/vetri?l=1200&h=1450&ante=2');
    await expect(page.getByText('Spessori di esempio')).toBeVisible();
    await page.getByRole('link', { name: 'Metti gli spessori veri' }).click();
    await page.getByRole('button', { name: /Profilo di esempio/ }).click();
    const sheet = page.getByRole('dialog');
    await sheet.getByLabel('Nome del profilo').fill('Taglio termico 70');
    const sides = sheet.getByLabel('Lato');
    const tops = sheet.getByLabel('Sopra');
    const bottoms = sheet.getByLabel('Sotto');
    await sides.nth(0).fill('58');
    await tops.nth(0).fill('58');
    await bottoms.nth(0).fill('38');
    await sides.nth(1).fill('68');
    await tops.nth(1).fill('68');
    await bottoms.nth(1).fill('68');
    await sheet.getByRole('button', { name: 'Salva' }).click();
    await expect(page.getByRole('button', { name: /Taglio termico 70/ })).toContainText('telaio 58/58/38 · anta 68');

    await page.goto('/#/vetri?l=1200&h=1450&ante=2');
    await expect(page.getByText('Spessori di esempio')).toHaveCount(0);
    // (1200 − 116 + 12 − 7) ÷ 2 = 544 → glass 544 − 136 − 10 = 398; height 1450 − 96 + 12 = 1366 → 1366 − 136 − 10 = 1220
    await expect(page.getByText('398 × 1.220')).toBeVisible();
  });

  test('a measure sheet makes one glass order', async ({ page }) => {
    await page.goto('/#/misure/s01');
    await page.getByRole('button', { name: 'Ordine vetri' }).click();
    await expect(page.locator('pre.order')).toContainText('Vetri per');
    await expect(page.locator('pre.order')).toContainText(' mm');
  });
});

import { expect, test } from '@playwright/test';

// Monday 14 December 2026, 10:00 in Rome: the demo data is anchored to this day.
const NOW = new Date('2026-12-14T09:00:00Z');

test.describe('assistant (offline, on the phone)', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('gi4nny.onboarded', '1'));
    await page.clock.setFixedTime(NOW);
    await page.goto('/#/oggi');
    await page.getByRole('button', { name: /Parla con GI4NNY/ }).click();
  });

  const say = async (page: import('@playwright/test').Page, text: string) => {
    const box = page.getByRole('textbox', { name: 'Scrivi invece' });
    await box.fill(text);
    await box.press('Enter');
  };

  test('reads the agenda at once, without a confirm card', async ({ page }) => {
    await say(page, 'cosa ho oggi');
    const log = page.getByRole('log');
    await expect(log).toContainText('Oggi hai 2 cose. La prima: alle 9:30 sopralluogo finestre da Mario Rossi.');
    await expect(log).toContainText('09:30 Sopralluogo finestre');
    await expect(page.getByRole('region', { name: 'Ho capito così:' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Apri l’agenda' }).click();
    await expect(page.getByRole('link', { name: 'Agenda' })).toHaveAttribute('aria-current', 'page');
  });

  test('a new client needs Conferma, then it is saved', async ({ page }) => {
    await say(page, 'nuovo cliente Mario Bruno 3331234567');
    const card = page.getByRole('region', { name: 'Ho capito così:' });
    await expect(card).toContainText('Mario Bruno');
    await expect(card).toContainText('333 1234567');
    await card.getByRole('button', { name: 'Conferma' }).click();
    await expect(page.getByRole('log')).toContainText('Fatto, Mario Bruno è tra i clienti.');
    await page.getByRole('button', { name: 'Chiudi' }).first().click();
    await page.getByRole('link', { name: 'Clienti' }).click();
    await expect(page.getByRole('link', { name: /Mario Bruno/ })).toBeVisible();
  });

  test('a confirmed client is still there after the app restarts', async ({ page }) => {
    await say(page, 'nuovo cliente Carla Persistente 3339998877');
    await page.getByRole('region', { name: 'Ho capito così:' }).getByRole('button', { name: 'Conferma' }).click();
    await expect(page.getByRole('log')).toContainText('Carla Persistente');
    await page.waitForTimeout(700); // the store saves 400 ms after a change
    await page.goto('/#/clienti');
    await expect(page.getByRole('link', { name: /Carla Persistente/ })).toBeVisible();
  });

  test('Annulla writes nothing; Correggi puts the phrase back to fix it', async ({ page }) => {
    await say(page, 'nuovo cliente Paolo Ferri 3471112222');
    await page.getByRole('region', { name: 'Ho capito così:' }).getByRole('button', { name: 'Annulla' }).click();
    await expect(page.getByRole('log')).toContainText('Va bene, non ho segnato niente.');
    await say(page, 'fissa un sopralluogo da Rossi giovedì alle 9');
    await expect(page.getByRole('region', { name: 'Ho capito così:' })).toContainText('Giovedì 17 alle 9');
    await page.getByRole('region', { name: 'Ho capito così:' }).getByRole('button', { name: 'Correggi' }).click();
    await expect(page.getByRole('textbox', { name: 'Scrivi invece' })).toHaveValue('fissa un sopralluogo da Rossi giovedì alle 9');
  });

  test('an unknown phrase gets three suggestions, and a suggestion works', async ({ page }) => {
    await say(page, 'che tempo fa');
    await expect(page.getByRole('log')).toContainText('Questa non l’ho capita.');
    await page.getByRole('log').getByRole('button', { name: 'Cerca cliente Rossi' }).click();
    await expect(page.getByRole('log')).toContainText('Mario Rossi, Via dei Glicini 12, Sassuolo.');
  });

  test('chiama shows a call button with the number', async ({ page }) => {
    await say(page, 'chiama Esposito');
    await expect(page.getByRole('log')).toContainText('Chiamo Giuseppe Esposito al +39 338 4445566?');
    await expect(page.getByRole('log').getByRole('button', { name: 'Chiama' })).toBeVisible();
  });
});

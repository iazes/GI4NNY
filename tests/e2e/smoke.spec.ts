import { expect, test } from '@playwright/test';

test('the app opens on Oggi with the tab bar and the mic', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gi4nny.onboarded', '1'));
  await page.goto('/');
  await expect(page.getByRole('navigation')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Oggi' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: /Parla con GI4NNY/ })).toBeVisible();
});

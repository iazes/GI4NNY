import { expect, test } from '@playwright/test';

test('the app opens', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('GI4NNY');
});

import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';

// Fixed "today" so screenshots are stable: Monday 14 December 2026, 10:00 in Rome.
const NOW = new Date('2026-12-14T09:00:00Z');

const screens: { name: string; hash: string; heading?: RegExp }[] = [
  { name: 'oggi', hash: '#/oggi', heading: /Lunedì 14 dicembre/ },
  { name: 'assistente', hash: '#/oggi' },
  { name: 'assistente-conversazione', hash: '#/oggi' },
  { name: 'clienti', hash: '#/clienti', heading: /Clienti/ },
  { name: 'cliente', hash: '#/clienti/c02' },
  { name: 'lavori', hash: '#/lavori', heading: /Lavori/ },
  { name: 'preventivi', hash: '#/lavori?v=preventivi' },
  { name: 'lavoro', hash: '#/lavori/l03' },
  { name: 'preventivo', hash: '#/preventivi/p01' },
  { name: 'misure', hash: '#/misure/s01' },
  { name: 'agenda', hash: '#/agenda', heading: /Agenda/ },
  { name: 'archivio', hash: '#/archivio', heading: /Archivio/ },
  { name: 'documento', hash: '#/documenti/d01' },
  { name: 'certificazioni', hash: '#/certificazioni' },
  { name: 'da-sistemare', hash: '#/da-sistemare' },
  { name: 'impostazioni', hash: '#/impostazioni', heading: /Impostazioni/ },
  { name: 'vetri', hash: '#/vetri?l=1200&h=1450&ante=2', heading: /Calcolo vetri/ },
  { name: 'vetri-vuoto', hash: '#/vetri' },
  { name: 'conti', hash: '#/conti', heading: /Conti/ },
  { name: 'profili-vetri', hash: '#/profili-vetri', heading: /Profili e regole vetri/ },
  { name: 'conti-vuoto', hash: '#/conti?state=empty' },
  { name: 'oggi-vuoto', hash: '#/oggi?state=empty' },
  { name: 'clienti-vuoto', hash: '#/clienti?state=empty' },
  { name: 'oggi-errore', hash: '#/oggi?state=error' },
  { name: 'oggi-caricamento', hash: '#/oggi?state=loading' },
  { name: 'oggi-offline', hash: '#/oggi?state=offline' },
];

mkdirSync('.artifacts/screens', { recursive: true });

for (const scheme of ['light', 'dark'] as const) {
  test.describe(scheme, () => {
    test.use({ colorScheme: scheme });
    for (const s of screens) {
      test(`${s.name}`, async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem('gi4nny.onboarded', '1'));
        await page.clock.setFixedTime(NOW);
        await page.goto(`/${s.hash}`);
        if (s.name.startsWith('assistente')) await page.getByRole('button', { name: /Parla con GI4NNY/ }).click();
        if (s.name === 'assistente-conversazione') {
          const box = page.getByRole('textbox', { name: 'Scrivi invece' });
          await box.fill('cosa ho oggi');
          await box.press('Enter');
          await box.fill('nuovo cliente Mario Bruno 3331234567');
          await box.press('Enter');
          await expect(page.getByRole('region', { name: 'Ho capito così:' })).toBeVisible();
        }
        if (s.heading) await expect(page.locator('h1').first()).toHaveText(s.heading);
        else await page.waitForTimeout(150);
        await page.waitForTimeout(350); // let entry animations finish
        await page.screenshot({ path: `.artifacts/screens/${s.name}.${scheme}.png` });
        // No horizontal overflow on any screen.
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  });
}

import { expect, test } from '@playwright/test';

const modes = ['light', 'dark'] as const;
const contrasts = ['standard', 'medium', 'high'] as const;

for (const mode of modes) {
  for (const contrast of contrasts) {
    test(`overview ${mode} ${contrast}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/iframe.html?id=overview--all-components&viewMode=story&globals=mode:${mode};contrast:${contrast}`);
      await expect(page.getByRole('heading', { level: 1, name: 'UI kit overview' })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`overview-${mode}-${contrast}.png`, { fullPage: true });
    });
  }
}

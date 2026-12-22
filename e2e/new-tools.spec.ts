import { expect, test } from '@playwright/test';

test('Bijoy text becomes Unicode and back, in the browser', async ({ page }) => {
  await page.goto('/tool/bijoy-unicode-converter/');
  await page
    .getByLabel('Bijoy text (SutonnyMJ)')
    .fill('Avgvi †mvbvi evsjv, Avwg †Zvgvq fv‡jvevwm|');
  await expect(page.getByLabel('Unicode text')).toHaveValue(
    'আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।',
  );
  await page.getByRole('button', { name: 'Use output as input' }).click();
  await expect(page.getByLabel('Unicode → Bijoy')).toBeChecked();
  await expect(page.getByLabel('Bijoy text', { exact: true })).toHaveValue(
    'Avgvi ‡mvbvi evsjv, Avwg ‡Zvgvq fv‡jvevwm|',
  );
});

test('converts land units live, in Bangla too', async ({ page }) => {
  await page.goto('/tool/land-converter/');
  const row = (label: string) =>
    page.locator('.result-row').filter({ has: page.locator('dt', { hasText: label }) });
  await expect(row('Decimal (shatak)').locator('.result-value')).toHaveText('33.0579');
  await page.getByLabel('Unit', { exact: true }).selectOption('acre');
  await page.getByLabel('Area', { exact: true }).fill('1');
  await expect(row('Decimal (shatak)').locator('.result-value')).toHaveText('100');
  await expect(row('In bigha, katha and chhatak').locator('.result-value')).toHaveText(
    '3 bigha 0 katha 8 chhatak',
  );
  await page.getByRole('button', { name: 'Switch language to Bangla' }).click();
  await expect(row('শতাংশ (শতক)').locator('.result-value')).toHaveText('১০০');
});

for (const path of ['/tool/bijoy-unicode-converter/', '/tool/land-converter/', '/']) {
  test(`no horizontal scrolling at 360 px: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(path);
    await page.evaluate(() => {
      localStorage.setItem('nguh.favorites', '["bijoy-unicode-converter","land-converter"]');
    });
    await page.reload();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

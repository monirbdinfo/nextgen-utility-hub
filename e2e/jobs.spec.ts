import { expect, test } from '@playwright/test';

test('"Generate CV" fills the preview, and printing shows only the CV', async ({ page }) => {
  await page.goto('/tool/cv-templates/');
  await page.getByLabel('Full name *').fill('Rahim Uddin');
  await page.getByLabel('Target role').fill('Accountant');
  await page.getByRole('button', { name: 'Generate CV' }).click();
  await expect(page.locator('.document-preview-body')).toHaveText('Rahim Uddin\nAccountant');

  // Print without opening the dialog, then look at the page as the printer would.
  await page.evaluate(() => {
    window.print = () => {};
  });
  await page.getByRole('button', { name: 'Print / Save PDF' }).click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#print-root')).toBeVisible();
  await expect(page.locator('#print-root')).toHaveText('Rahim Uddin\nAccountant');
  await expect(page.locator('header.header')).toBeHidden();
  await expect(page.locator('#app')).toBeHidden();
  // After printing, the page is back to normal.
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(page.locator('#print-root')).toHaveCount(0);
});

test('the checklist counts ticks and lists what is left', async ({ page }) => {
  await page.goto('/tool/cv-checklist/');
  await page.getByLabel('CV / Resume tailored to this job').check();
  await page.getByLabel('Cover letter / application letter').check();
  await expect(page.locator('.checklist-progress')).toHaveText('2 of 11 complete (18%)');
  await expect(page.locator('.checklist-remaining li')).toHaveCount(9);
});

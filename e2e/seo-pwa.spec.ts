import { expect, test } from '@playwright/test';
import { SUBPATH, SUBPATH_PORT } from '../playwright.config';

const SUB = `http://127.0.0.1:${SUBPATH_PORT}${SUBPATH}`;

test('opens a tool from its clean URL, with its own title and canonical link', async ({ page }) => {
  await page.goto('/tool/emi-calculator/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Loan EMI Calculator');
  await expect(page).toHaveTitle(/Loan EMI Calculator/);
  // The page file carries the SEO tags (the app keeps them).
  const canonical = page.locator('link[rel="canonical"]');
  await expect(canonical).toHaveAttribute('href', /\/tool\/emi-calculator\/$/);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(2);
});

test('moves an old #/tool link to the clean URL', async ({ page }) => {
  await page.goto('/#/tool/taka-in-words');
  await expect(page).toHaveURL(/\/tool\/taka-in-words\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Taka in Words');
});

test('back and forward work between clean URLs', async ({ page }) => {
  await page.goto('/');
  await page.locator('.card-link').first().click();
  await expect(page).toHaveURL(/\/category\/general\/$/);
  await page.getByRole('link', { name: 'Age Calculator' }).first().click();
  await expect(page).toHaveURL(/\/tool\/age-calculator\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/category\/general\/$/);
  await expect(page.locator('#category-heading')).toHaveText('General Utilities');
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Age Calculator');
});

test('clean URLs work under the GitHub Pages sub-path', async ({ page }) => {
  await page.goto(`${SUB}tool/digit-converter/`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Digits/);
  await page.getByLabel('Breadcrumb').getByRole('link').nth(1).click();
  await expect(page).toHaveURL(`${SUB}category/bangla/`);
  await page.reload();
  await expect(page.locator('#category-heading')).toHaveText('Bangla Number & Text Toolkit');
});

test('serves the sitemap, robots.txt and manifest', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/tool/age-calculator/</loc>');
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest.name).toBe('NextGen Utility Hub');
  expect((await request.get('/icons/icon-512.png')).ok()).toBe(true);
});

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' });

  test('tools open without a connection once the site has been visited', async ({
    page,
    context,
  }) => {
    await page.goto('/');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    // Wait until the worker controls the page (it claims clients on activation).
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.goto('/tool/text-counter/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Word & Character Counter');
    await page.goto('/tool/taka-in-words/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Taka in Words');
    await context.setOffline(false);
  });
});

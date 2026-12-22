import { expect, test } from '@playwright/test';

/** Pages built with showcase(): General Utilities, Bangla Number & Text, and File tools. */
const PAGES = [
  'date-difference',
  'emi-calculator',
  'bandwidth-calculator',
  'unit-converter',
  'land-converter',
  'digit-converter',
  'taka-in-words',
  'date-formatter',
  'unicode-cleaner',
  'bijoy-unicode-converter',
  'image-converter',
  'image-resizer',
  'image-cropper',
  'pdf-create',
  'pdf-merge',
  'pdf-tools',
  'pdf-compress',
  'cv-templates',
  'cover-letter-templates',
  'cv-checklist',
];
const WIDTHS = [1440, 1024, 768, 390, 320];

for (const id of PAGES) {
  for (const lang of ['en', 'bn'] as const) {
    test(`${id} (${lang}): no overflow at any width`, async ({ page }) => {
      await page.addInitScript((l) => localStorage.setItem('nguh.lang', l), lang);
      await page.goto(`/tool/${id}/`);
      // Fill in the first example (where there is one) so result tiles are on screen too.
      // File tools need the user's own file, so they have no examples.
      if (await page.locator('.sc-example').count()) {
        await page.locator('.sc-example').first().click();
        await expect(async () => {
          const shown = await page
            .locator('.sc-result')
            .evaluate((el) =>
              [...el.querySelectorAll<HTMLElement>('.result-value, textarea, output, pre')].some(
                (x) =>
                  ((x as HTMLTextAreaElement).value ?? x.textContent ?? '').replace('—', '').trim(),
              ),
            );
          expect(shown).toBe(true);
        }).toPass();
      }
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        const problems = await page.evaluate(() => {
          const out: string[] = [];
          const doc = document.documentElement;
          if (doc.scrollWidth > doc.clientWidth)
            out.push(`page scrolls by ${doc.scrollWidth - doc.clientWidth}px`);
          // Nothing may stick out of its card.
          for (const card of document.querySelectorAll<HTMLElement>(
            '.sc-form, .sc-result, .sc-feature, .sc-panel, .sc-tile, .result-row, .sc-example, .sc-related-link',
          )) {
            const box = card.getBoundingClientRect();
            for (const el of card.querySelectorAll<HTMLElement>('*')) {
              const r = el.getBoundingClientRect();
              if (r.width && r.right > box.right + 1)
                out.push(
                  `${el.tagName}.${el.className} sticks out of ${card.className} by ${Math.round(r.right - box.right)}px`,
                );
            }
          }
          return out;
        });
        expect(problems, `${width}px`).toEqual([]);
      }
    });
  }
}

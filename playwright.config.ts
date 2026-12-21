import { defineConfig, devices } from '@playwright/test';

// Minimal typing for the env reads below; avoids adding @types/node just for this file.
declare const process: { env: Record<string, string | undefined> };

const PORT = 4173;
export const SUBPATH_PORT = 4174;
export const SUBPATH = '/nextgen-utility-hub/';
const CROSS_BROWSER_SPECS = [
  'cross-browser.spec.ts',
  'exif.spec.ts',
  'photo.spec.ts',
  'general.spec.ts',
  'network.spec.ts',
  'network-online.spec.ts',
  'network-tools.spec.ts',
  'productivity.spec.ts',
  'qr.spec.ts',
  'speed-reverse.spec.ts',
  'pdf.spec.ts',
  'network-rdap.spec.ts',
  'provider-tools.spec.ts',
  'age-layout.spec.ts',
  'number-words.spec.ts',
  'bimi.spec.ts',
  'name-checker.spec.ts',
  'image-to-text.spec.ts',
];

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}/`,
    trace: 'retain-on-failure',
    // The offline service worker would answer requests before page.route() mocks see them.
    // e2e/seo-pwa.spec.ts turns it back on to test offline use.
    serviceWorkers: 'block',
  },
  // Chromium runs every spec. Firefox and WebKit run the engine-neutral cross-browser,
  // EXIF orientation, photo resizer, general utility, network, productivity and QR specs.
  // `npm run test:e2e` stays Chromium-only and `npm run test:e2e:cross` runs the other two.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testMatch: CROSS_BROWSER_SPECS,
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testMatch: CROSS_BROWSER_SPECS,
    },
  ],
  // Test the production build, served exactly as GitHub Pages would serve static files.
  // The second server mounts the same build under the GitHub Pages project sub-path.
  // Playwright starts web servers one after another, so the build finishes first.
  webServer: [
    {
      command: `npm run build && npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
      url: `http://127.0.0.1:${PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: `npx vite preview --host 127.0.0.1 --port ${SUBPATH_PORT} --strictPort --base ${SUBPATH}`,
      url: `http://127.0.0.1:${SUBPATH_PORT}${SUBPATH}`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});

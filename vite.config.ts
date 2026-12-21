/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { ocrAssets } from './build/ocr-assets.mjs';
import { pwa } from './build/pwa';
import { seoPages } from './build/seoPages';
import { categories, tools } from './src/registry';

// Minimal typing for the env read below; avoids adding @types/node just for this file.
declare const process: { env: Record<string, string | undefined> };

/** Public address of the site, for canonical URLs and the sitemap. Override with SITE_URL. */
const SITE_URL = (process.env.SITE_URL ?? 'https://tools.nextgentechbd.com/').replace(/\/?$/, '/');

export default defineConfig({
  // Relative base keeps the build deployable on GitHub Pages project sites.
  base: './',
  plugins: [
    // Serves the Image to Text engine and language files from this site (see build/ocr-assets.mjs).
    ocrAssets(),
    // One HTML page per route, plus sitemap.xml, robots.txt and 404.html (see build/seoPages.ts).
    seoPages({
      siteUrl: SITE_URL,
      tools,
      categories,
      lastmod: new Date().toISOString().slice(0, 10),
    }),
    // Offline service worker (see build/pwa.ts). Runs after seoPages so
    // that every route's page is precached.
    pwa({
      publicFiles: [
        'icons/icon.svg',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/icon-maskable-512.png',
        'icons/apple-touch-icon.png',
        'manifest.webmanifest',
      ],
    }),
  ],
  build: { target: 'es2022', sourcemap: true },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    // tokens.css is read raw by the contrast test; other CSS stays stubbed.
    css: { include: [/tokens\.css/] },
  },
});

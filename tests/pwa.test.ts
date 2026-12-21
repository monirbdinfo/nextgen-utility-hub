import { afterEach, describe, expect, it, vi } from 'vitest';
import { hashList, precacheList, serviceWorker } from '../build/pwa';
import {
  canInstall,
  initPwa,
  onInstallChange,
  promptInstall,
  resetPwaForTests,
} from '../src/lib/pwa';
import manifest from '../public/manifest.webmanifest?raw';

describe('service worker build', () => {
  const files = precacheList([
    'index.html',
    'tool/age-calculator/index.html',
    'assets/index-abc.js',
    'assets/index-abc.js.map',
    'ocr/lang/ben.traineddata.gz',
    'latency-probe.txt',
    'sitemap.xml',
    'robots.txt',
    '404.html',
    'icons/icon-192.png',
  ]);

  it('precaches the pages and built files, but not live checks, maps or OCR data', () => {
    expect(files).toEqual([
      './',
      'assets/index-abc.js',
      'icons/icon-192.png',
      'tool/age-calculator/',
    ]);
  });

  it('changes the cache name when the files change', () => {
    expect(hashList(files)).toBe(hashList([...files]));
    expect(hashList(files)).not.toBe(hashList([...files, 'assets/new.js']));
  });

  it('writes a worker that only answers its own site and never caches the latency probe', () => {
    const src = serviceWorker(files, 'v1');
    expect(src).toContain("const CACHE = 'nguh-v1';");
    expect(src).toContain(JSON.stringify(files));
    expect(src).toContain('latency-probe');
    expect(src).toContain("if (req.method !== 'GET') return;");
    expect(() => new Function(src)).not.toThrow(); // valid JavaScript
  });

  it('ships a manifest with standard and maskable icons and relative URLs', () => {
    const m = JSON.parse(manifest);
    expect(m.start_url).toBe('./');
    expect(m.scope).toBe('./');
    expect(m.display).toBe('standalone');
    expect(m.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);
    expect(m.icons.some((i: { sizes: string }) => i.sizes === '512x512')).toBe(true);
    for (const s of m.shortcuts) expect(s.url).toMatch(/^tool\/[a-z0-9-]+\/$/);
  });
});

describe('install offer', () => {
  afterEach(() => resetPwaForTests());

  it('appears when the browser offers it and goes away once used', async () => {
    initPwa(false);
    const changed = vi.fn();
    onInstallChange(changed);
    expect(canInstall()).toBe(false);
    const prompt = vi.fn(async () => {});
    const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    });
    window.dispatchEvent(offer);
    expect(offer.defaultPrevented).toBe(true);
    expect(canInstall()).toBe(true);
    expect(await promptInstall()).toBe(true);
    expect(prompt).toHaveBeenCalledOnce();
    expect(canInstall()).toBe(false);
    expect(changed).toHaveBeenCalledTimes(2);
  });
});

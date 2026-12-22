import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LANG_KEY, mountApp } from '../src/ui/app';

/**
 * On the illustrated pages the input and result cards are named by their headings. A heading
 * must never repeat the name of a control on the page (e.g. a card called "Cleaned text" around
 * a text box called "Cleaned text"): screen readers would announce two things with one name.
 */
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

let dispose: (() => void) | null = null;

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});

afterEach(() => {
  dispose?.();
  dispose = null;
});

const norm = (s: string | null | undefined): string => (s ?? '').replace(/\s+/g, ' ').trim();

describe('card headings do not repeat control names', () => {
  for (const lang of ['en', 'bn'] as const) {
    it.each(PAGES)(`%s (${lang})`, (id) => {
      localStorage.setItem(LANG_KEY, lang);
      history.replaceState(null, '', `/tool/${id}/`);
      document.body.innerHTML = '<div id="app"></div>';
      const root = document.getElementById('app') as HTMLElement;
      dispose = mountApp(root);
      const cards = [...root.querySelectorAll<HTMLElement>('.sc-upload, .sc-form, .sc-result')].map(
        (c) => norm(document.getElementById(c.getAttribute('aria-labelledby') ?? '')?.textContent),
      );
      const labels = [...root.querySelectorAll<HTMLLabelElement>('.sc-page label')].map((l) =>
        norm(l.textContent),
      );
      for (const name of cards) {
        expect(name).not.toBe('');
        expect(labels).not.toContain(name);
      }
      expect(new Set(cards).size).toBe(cards.length);
    });
  }
});

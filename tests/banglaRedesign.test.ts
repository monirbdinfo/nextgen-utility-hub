import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountApp } from '../src/ui/app';

let dispose: (() => void) | null = null;

function open(path: string): HTMLElement {
  history.replaceState(null, '', path);
  document.body.innerHTML = '<div id="app"></div>';
  const root = document.getElementById('app') as HTMLElement;
  dispose = mountApp(root);
  return root;
}

const $ = <T extends Element = HTMLInputElement>(root: ParentNode, sel: string): T => {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`missing ${sel}`);
  return el;
};

const example = (root: ParentNode, n: number): void =>
  $<HTMLButtonElement>(root, `.sc-examples li:nth-child(${n}) .sc-example`).click();

const PAGES = [
  ['digit-converter', 'Your text'],
  ['taka-in-words', 'Amount'],
  ['date-formatter', 'Pick a date'],
  ['unicode-cleaner', 'Your text'],
  ['bijoy-unicode-converter', 'Text to convert'],
] as const;

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  dispose?.();
  dispose = null;
});

describe('Bangla toolkit pages use the illustrated layout', () => {
  it.each(PAGES)('%s', (id, formTitle) => {
    const root = open(`/tool/${id}/`);
    const page = $<HTMLElement>(root, '.sc-page.sc-cat-bangla');
    expect(root.querySelector('.tool-header-illustration svg.sc-hero-art')).not.toBeNull();
    const form = $<HTMLElement>(page, '.sc-form');
    expect(document.getElementById(form.getAttribute('aria-labelledby')!)?.textContent).toBe(
      formTitle,
    );
    expect(page.querySelectorAll('.sc-feature')).toHaveLength(4);
    expect(page.querySelector('.sc-how p')).not.toBeNull();
    expect(page.querySelectorAll('.sc-example')).toHaveLength(4);
    // The five other Bangla tools (including Number to Words).
    expect(page.querySelectorAll('.sc-related-link')).toHaveLength(5);
    expect(page.querySelector('details.tool-notes')).toBeNull();
    const ids = [...page.querySelectorAll('[id]')].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('draws the header pictures from the real converters', () => {
    let root = open('/tool/taka-in-words/');
    expect($(root, '.taka-hero-art').textContent).toContain('এক লক্ষ পঁচিশ হাজার টাকা মাত্র');
    dispose?.();
    root = open('/tool/bijoy-unicode-converter/');
    expect($(root, '.bijoy-hero-art').textContent).toContain('আমার সোনার বাংলা'.normalize('NFC'));
  });
});

describe('examples', () => {
  it('Digits: ticks the direction and converts', () => {
    const root = open('/tool/digit-converter/');
    example(root, 1);
    expect($(root, '#digits-dir-en').checked).toBe(true);
    expect($<HTMLTextAreaElement>(root, '#digits-output').value).toBe('+880 1712-345678');
    example(root, 4);
    expect($(root, '#digits-dir-bn').checked).toBe(true);
    expect($<HTMLTextAreaElement>(root, '#digits-output').value).toBe('Roll ১০২৩৪৫, GPA ৫.০০');
  });

  it('Taka in Words', () => {
    const root = open('/tool/taka-in-words/');
    example(root, 1);
    expect($(root, '.result-row-primary .result-value').textContent).toBe(
      'One Lakh Twenty-Five Thousand Taka and Fifty Poisha Only',
    );
  });

  it('Date Text Formatter', () => {
    const root = open('/tool/date-formatter/');
    example(root, 1);
    expect($(root, '#fmt-date').value).toBe('1971-12-16');
    expect($(root, '.result-body').textContent).toContain('Thursday, 16 December 1971');
  });

  it('Unicode Text Cleaner removes hidden characters', () => {
    const root = open('/tool/unicode-cleaner/');
    example(root, 3);
    expect($<HTMLTextAreaElement>(root, '#clean-output').value).toBe('Password and নাম ঠিকানা');
  });

  it('Bijoy converter switches direction for the Unicode examples', () => {
    const root = open('/tool/bijoy-unicode-converter/');
    example(root, 3);
    expect($(root, '#bijoy-dir-to-bijoy').checked).toBe(true);
    expect($<HTMLTextAreaElement>(root, '#bijoy-output').value).toBe('Avgvi ‡mvbvi evsjv');
  });
});

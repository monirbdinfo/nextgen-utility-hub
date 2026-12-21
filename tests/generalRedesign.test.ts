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

function set(root: ParentNode, sel: string, value: string): void {
  const el = $<HTMLInputElement | HTMLSelectElement>(root, sel);
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

const PAGES = [
  ['date-difference', 'Choose two dates'],
  ['emi-calculator', 'Loan details'],
  ['bandwidth-calculator', 'Your connection'],
  ['unit-converter', 'What to convert'],
  ['land-converter', 'Land area'],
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

describe('General Utilities pages use the illustrated layout', () => {
  it.each(PAGES)('%s', (id, formTitle) => {
    const root = open(`/tool/${id}/`);
    const page = $<HTMLElement>(root, '.sc-page');
    // Header illustration, titled cards, features, information and related tools.
    expect(root.querySelector('.tool-header-illustration svg.sc-hero-art')).not.toBeNull();
    const form = $<HTMLElement>(page, '.sc-form');
    expect(document.getElementById(form.getAttribute('aria-labelledby')!)?.textContent).toBe(
      formTitle,
    );
    const result = $<HTMLElement>(page, '.sc-result');
    expect(document.getElementById(result.getAttribute('aria-labelledby')!)).not.toBeNull();
    expect(page.querySelectorAll('.sc-feature')).toHaveLength(4);
    expect(page.querySelector('.sc-how p')).not.toBeNull();
    expect(page.querySelectorAll('.sc-checks li')).toHaveLength(4);
    expect(page.querySelectorAll('.sc-example')).toHaveLength(4);
    // Related tools: the other five General tools, and the generic list is not repeated.
    expect(page.querySelectorAll('.sc-related-link')).toHaveLength(5);
    expect(root.querySelector('nav.related')).toBeNull();
    // The old notes disclosure became the "How" panel.
    expect(page.querySelector('details.tool-notes')).toBeNull();
    // Unique heading ids.
    const ids = [...page.querySelectorAll('[id]')].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('examples fill the form and show a result', () => {
  it('Date Difference', () => {
    const root = open('/tool/date-difference/');
    $<HTMLButtonElement>(root, '.sc-example:nth-of-type(1)').click();
    ($(root, '.sc-examples li:nth-child(4) .sc-example') as HTMLButtonElement).click();
    expect($(root, '#diff-start').value).toBe('1971-03-26');
    expect($(root, '.result-row-primary .result-value').textContent).toBe(
      '55 years, 0 months, 0 days',
    );
  });

  it('EMI', () => {
    const root = open('/tool/emi-calculator/');
    ($(root, '.sc-examples li:nth-child(4) .sc-example') as HTMLButtonElement).click();
    expect($(root, '#emi-unit').value).toBe('months');
    expect($(root, '.result-row-primary .result-value').textContent).toBe('৳ 8,884.88');
  });

  it('Land', () => {
    const root = open('/tool/land-converter/');
    ($(root, '.sc-examples li:nth-child(3) .sc-example') as HTMLButtonElement).click();
    const acre = [...root.querySelectorAll('.result-row')].find(
      (r) => r.querySelector('dt')?.textContent === 'Acre',
    );
    expect(acre?.querySelector('.result-value')?.textContent).toBe('1');
  });
});

describe('Bandwidth & Data Usage', () => {
  it('shows both estimates as tiles and updates live', () => {
    const root = open('/tool/bandwidth-calculator/');
    expect($(root, '#bw-time').textContent).toBe('1 min 20 s');
    expect($(root, '#bw-used').textContent).toBe('4.5 GB');
    set(root, '#bw-size', '2');
    set(root, '#bw-speed', '100');
    expect($(root, '#bw-time').textContent).toBe('2 min 40 s');
    ($(root, '.sc-examples li:nth-child(4) .sc-example') as HTMLButtonElement).click();
    expect($(root, '#bw-used').textContent).toBe('9 GB');
  });

  it('uses Bangla units and digits in Bangla', () => {
    const root = open('/tool/bandwidth-calculator/');
    $<HTMLButtonElement>(root, '#lang-btn').click();
    expect($(root, '#bw-time').textContent).toBe('১ মিনিট ২০ সেকেন্ড');
  });
});

describe('Unit Converter', () => {
  it('starts with metres to kilometres and shows the rate', () => {
    const root = open('/tool/unit-converter/');
    expect($(root, '#unit-from').value).toBe('m');
    expect($(root, '#unit-to').value).toBe('km');
    expect($(root, '#unit-result').textContent).toBe('0.001 km');
    expect($(root, '#unit-rate').textContent).toBe('1 m = 0.001 km');
  });

  it('swaps units, and examples switch the category first', () => {
    const root = open('/tool/unit-converter/');
    $<HTMLButtonElement>(root, '#unit-swap').click();
    expect($(root, '#unit-result').textContent).toBe('1,000 m');
    ($(root, '.sc-examples li:nth-child(3) .sc-example') as HTMLButtonElement).click();
    expect($(root, '#unit-kind').value).toBe('temperature');
    expect($(root, '#unit-result').textContent).toBe('38.3333333333 °C');
    expect($(root, '#unit-rate').textContent).toBe('');
  });
});

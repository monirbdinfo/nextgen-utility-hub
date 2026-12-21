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
  const el = $<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(root, sel);
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

const rowValue = (root: ParentNode, label: string): string | undefined =>
  [...root.querySelectorAll('.result-row')]
    .find((r) => r.querySelector('dt')?.textContent === label)
    ?.querySelector('.result-value')?.textContent ?? undefined;

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});

afterEach(() => {
  dispose?.();
  dispose = null;
});

describe('Bijoy ⇄ Unicode Converter', () => {
  it('converts Bijoy to Unicode as you type', () => {
    const root = open('/tool/bijoy-unicode-converter/');
    expect($(root, 'h1').textContent).toBe('Bijoy ⇄ Unicode Converter');
    set(root, '#bijoy-input', 'Avgvi †mvbvi evsjv');
    expect($<HTMLTextAreaElement>(root, '#bijoy-output').value).toBe('আমার সোনার বাংলা');
    expect($(root, '#bijoy-info').textContent).toBe('');
  });

  it('converts Unicode to Bijoy and explains how to view the result', () => {
    const root = open('/tool/bijoy-unicode-converter/');
    $(root, '#bijoy-dir-to-bijoy').click();
    expect($(root, 'label[for="bijoy-input"]').textContent).toBe('Unicode Bangla text');
    set(root, '#bijoy-input', 'বাংলাদেশ');
    expect($<HTMLTextAreaElement>(root, '#bijoy-output').value).toBe('evsjv‡`k');
    expect($(root, '#bijoy-info').textContent).toContain('SutonnyMJ');
  });

  it('points out text that is already Unicode, and swaps direction with the output', () => {
    const root = open('/tool/bijoy-unicode-converter/');
    set(root, '#bijoy-input', 'আমি');
    expect($(root, '#bijoy-info').textContent).toContain('already looks like Unicode');
    set(root, '#bijoy-input', 'Avwg');
    expect($<HTMLTextAreaElement>(root, '#bijoy-output').value).toBe('আমি');
    $<HTMLButtonElement>(root, '.result .form-actions .btn:nth-child(2)').click();
    expect($<HTMLTextAreaElement>(root, '#bijoy-input').value).toBe('আমি');
    expect($<HTMLInputElement>(root, '#bijoy-dir-to-bijoy').checked).toBe(true);
    expect($<HTMLTextAreaElement>(root, '#bijoy-output').value).toBe('Avwg');
  });

  it('keeps the text and direction across a language switch', () => {
    const root = open('/tool/bijoy-unicode-converter/');
    $(root, '#bijoy-dir-to-bijoy').click();
    set(root, '#bijoy-input', 'আমি');
    $<HTMLButtonElement>(root, '#lang-btn').click();
    expect($<HTMLTextAreaElement>(root, '#bijoy-input').value).toBe('আমি');
    expect($<HTMLInputElement>(root, '#bijoy-dir-to-bijoy').checked).toBe(true);
    expect($(root, 'label[for="bijoy-input"]').textContent).toBe('ইউনিকোড বাংলা লেখা');
  });
});

describe('Land Measurement Converter', () => {
  it('shows 1 bigha in every unit and as bigha–katha–chhatak', () => {
    const root = open('/tool/land-converter/');
    expect($(root, 'h1').textContent).toBe('Land Measurement Converter');
    // Live: the default (1 bigha) is converted straight away.
    expect(rowValue(root, 'Decimal (shatak)')).toBe('33.0579');
    expect(rowValue(root, 'Katha')).toBe('20');
    expect(rowValue(root, 'Square feet')).toBe('14,400');
    expect(rowValue(root, 'Bigha')).toBeUndefined(); // the unit typed in is not repeated
    expect(rowValue(root, 'In bigha, katha and chhatak')).toBe('1 bigha 0 katha 0 chhatak');
  });

  it('converts decimals typed in Bangla digits', () => {
    const root = open('/tool/land-converter/');
    set(root, '#land-unit', 'decimal');
    set(root, '#land-amount', '১০০');
    expect(rowValue(root, 'Acre')).toBe('1');
    expect(rowValue(root, 'In bigha, katha and chhatak')).toBe('3 bigha 0 katha 8 chhatak');
  });

  it('reports invalid amounts on the field', () => {
    const root = open('/tool/land-converter/');
    set(root, '#land-amount', '-2');
    expect($(root, '#land-amount').getAttribute('aria-invalid')).toBe('true');
    expect(root.textContent).toContain('The area cannot be negative.');
  });

  it('shows Bangla labels and digits in Bangla', () => {
    const root = open('/tool/land-converter/');
    set(root, '#land-amount', '2');
    $<HTMLButtonElement>(root, '#lang-btn').click();
    expect(rowValue(root, 'কাঠা')).toBe('৪০');
    expect(rowValue(root, 'বিঘা, কাঠা ও ছটাকে')).toBe('২ বিঘা ০ কাঠা ০ ছটাক');
  });
});

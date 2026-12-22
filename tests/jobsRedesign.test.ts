import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountApp } from '../src/ui/app';

let dispose: (() => void) | null = null;

function open(path: string, lang: 'en' | 'bn' = 'en'): HTMLElement {
  localStorage.setItem('nguh.lang', lang);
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

const preview = (root: ParentNode): HTMLElement => $(root, '.document-preview-body');
const generate = (root: ParentNode, label: string): void => {
  const button = [...root.querySelectorAll<HTMLButtonElement>('button')].find(
    (b) => b.textContent === label,
  );
  // The button must be inside the form, or clicking it does nothing (the old bug).
  expect(button?.closest('form')).not.toBeNull();
  button!.click();
};

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  dispose?.();
  dispose = null;
  document.getElementById('print-root')?.remove();
  delete document.body.dataset.print;
  vi.restoreAllMocks();
});

describe('CV templates', () => {
  it('"Generate CV" fills the preview (it used to do nothing)', () => {
    const root = open('/tool/cv-templates/');
    expect(preview(root).hidden).toBe(true);
    expect($(root, '.document-preview .result-empty').hidden).toBe(false);
    set(root, '#cv-name', 'Rahim Uddin');
    set(root, '#cv-role', 'Accountant');
    generate(root, 'Generate CV');
    expect(preview(root).hidden).toBe(false);
    expect(preview(root).textContent).toBe('Rahim Uddin\nAccountant');
  });

  it('asks for a name on the field itself', () => {
    const root = open('/tool/cv-templates/');
    generate(root, 'Generate CV');
    expect($(root, '#cv-name').getAttribute('aria-invalid')).toBe('true');
    expect(root.textContent).toContain('Enter your name first.');
  });

  it('the template style changes the CV', () => {
    const root = open('/tool/cv-templates/');
    set(root, '#cv-name', 'A');
    set(root, '#cv-role', 'Analyst');
    set(root, '#cv-experience', 'Job X');
    set(root, '#cv-education', 'BSc');
    set(root, '#cv-skills', 'Excel, SQL');
    generate(root, 'Generate CV');
    const classic = preview(root).textContent!;
    expect(classic.indexOf('WORK EXPERIENCE')).toBeLessThan(classic.indexOf('EDUCATION'));
    set(root, '#cv-template', 'graduate');
    const graduate = preview(root).textContent!;
    expect(graduate.indexOf('EDUCATION')).toBeLessThan(graduate.indexOf('WORK EXPERIENCE'));
    set(root, '#cv-template', 'modern');
    const modern = preview(root).textContent!;
    expect(modern.startsWith('A | Analyst')).toBe(true);
    expect(modern).toContain('Excel · SQL');
    expect(modern).toContain('Skills\n──────');
  });

  it('an example fills the form and builds the CV', () => {
    const root = open('/tool/cv-templates/');
    $<HTMLButtonElement>(root, '.sc-example').click();
    expect($(root, '#cv-name').value).toBe('Nusrat Jahan');
    expect($<HTMLSelectElement>(root, '#cv-template').value).toBe('graduate');
    expect(preview(root).textContent).toContain('EDUCATION\nBBA (Accounting)');
  });

  it('prints only a copy of the CV, then removes it', () => {
    const root = open('/tool/cv-templates/');
    set(root, '#cv-name', 'Rahim Uddin');
    const print = vi.fn();
    window.print = print;
    [...root.querySelectorAll<HTMLButtonElement>('button')]
      .find((b) => b.textContent === 'Print / Save PDF')!
      .click();
    expect(print).toHaveBeenCalledOnce();
    const holder = $(document, '#print-root');
    expect(holder.parentElement).toBe(document.body);
    expect(holder.textContent).toBe('Rahim Uddin');
    expect(document.body.dataset.print).toBe('doc');
    expect(holder.querySelectorAll('[id]')).toHaveLength(0); // no duplicate ids
    window.dispatchEvent(new Event('afterprint'));
    expect(document.getElementById('print-root')).toBeNull();
    expect(document.body.dataset.print).toBeUndefined();
  });
});

describe('Cover letter templates', () => {
  it('writes the opening for the chosen style', () => {
    const root = open('/tool/cover-letter-templates/');
    set(root, '#letter-name', 'Farhana');
    set(root, '#letter-role', 'Sales Officer');
    generate(root, 'Generate letter');
    expect(preview(root).textContent).toContain(
      'I am writing to apply for the position of Sales Officer.',
    );
    set(root, '#letter-template', 'career');
    expect(preview(root).textContent).toContain(
      'I am applying for the position of Sales Officer, bringing experience from a different field.',
    );
  });

  it('has a sensible sentence without a job title (no "position of the advertised position")', () => {
    const root = open('/tool/cover-letter-templates/');
    set(root, '#letter-name', 'Farhana');
    generate(root, 'Generate letter');
    expect(preview(root).textContent).toContain(
      'I am writing to apply for the advertised position.',
    );
  });

  it('writes correct Bangla: "<পদ> পদে আবেদন করছি"', () => {
    const root = open('/tool/cover-letter-templates/', 'bn');
    set(root, '#letter-name', 'ফারহানা');
    set(root, '#letter-role', 'প্রবেশনারি অফিসার');
    generate(root, 'চিঠি তৈরি করুন');
    expect(preview(root).textContent).toContain('আমি প্রবেশনারি অফিসার পদে আবেদন করছি।');
  });
});

describe('Application checklist', () => {
  it('shows progress, what is left, and resets', () => {
    const root = open('/tool/cv-checklist/');
    expect($(root, '.checklist-progress').textContent).toBe('0 of 11 complete (0%)');
    expect(root.querySelectorAll('.checklist-remaining li')).toHaveLength(11);
    for (const id of ['cv', 'letter', 'contact']) $(root, `#application-${id}`).click();
    expect($(root, '.checklist-progress').textContent).toBe('3 of 11 complete (27%)');
    expect($<HTMLProgressElement>(root, 'progress').value).toBe(3);
    expect(root.querySelectorAll('.checklist-remaining li')).toHaveLength(8);
    [...root.querySelectorAll<HTMLButtonElement>('button')]
      .find((b) => b.textContent === 'Reset checklist')!
      .click();
    expect($(root, '.checklist-progress').textContent).toBe('0 of 11 complete (0%)');
  });

  it('uses Bangla digits in Bangla', () => {
    const root = open('/tool/cv-checklist/', 'bn');
    $(root, '#application-cv').click();
    expect($(root, '.checklist-progress').textContent).toBe('১১টির মধ্যে ১টি সম্পন্ন (৯%)');
  });

  it('prints a copy of the checklist with the ticks', () => {
    const root = open('/tool/cv-checklist/');
    $(root, '#application-cv').click();
    window.print = vi.fn();
    [...root.querySelectorAll<HTMLButtonElement>('button')]
      .find((b) => b.textContent === 'Print / Save PDF')!
      .click();
    const boxes = [
      ...$(document, '#print-root').querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
    ];
    expect(boxes).toHaveLength(11);
    expect(boxes[0]!.checked).toBe(true);
    expect(boxes[1]!.checked).toBe(false);
  });
});

describe('layout', () => {
  it.each(['cv-templates', 'cover-letter-templates', 'cv-checklist'])('%s', (id) => {
    const root = open(`/tool/${id}/`);
    const page = $(root, '.sc-page.sc-cat-jobs');
    expect(root.querySelector('.tool-header-illustration svg.sc-hero-art')).not.toBeNull();
    expect(page.querySelectorAll('.sc-feature')).toHaveLength(4);
    expect(page.querySelectorAll('.sc-related-link')).toHaveLength(2);
    // Only site button classes.
    expect(page.querySelector('.button-primary, .button-secondary')).toBeNull();
  });
});

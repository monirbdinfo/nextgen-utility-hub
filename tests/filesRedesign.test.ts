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

const $ = <T extends Element = HTMLElement>(root: ParentNode, sel: string): T => {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`missing ${sel}`);
  return el;
};

const title = (card: HTMLElement): string | null | undefined =>
  document.getElementById(card.getAttribute('aria-labelledby') ?? '')?.textContent;

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});

afterEach(() => {
  dispose?.();
  dispose = null;
});

describe('image tools use the illustrated layout with an upload card', () => {
  it.each([
    ['image-converter', 'Conversion settings', 'Converted image'],
    ['image-resizer', 'New size', 'Resized image'],
    ['image-cropper', 'Crop settings', 'Cropped image'],
  ])('%s', (id, formTitle, resultTitle) => {
    const root = open(`/tool/${id}/`);
    const page = $(root, '.sc-page.sc-cat-files');
    expect(root.querySelector('.tool-header-illustration svg.sc-hero-art')).not.toBeNull();
    // Three cards: upload, settings (the real <form>) and result.
    const upload = $(page, '.sc-upload');
    expect(upload.classList.contains('image-input')).toBe(true);
    expect(title(upload)).toBe('Your image');
    const form = $(page, 'form.sc-form');
    expect(title(form)).toBe(formTitle);
    expect(upload.classList.contains('sc-form')).toBe(false);
    expect(title($(page, '.sc-result'))).toBe(resultTitle);
    // The old settings heading was replaced, not duplicated.
    expect(form.querySelectorAll(':scope h2')).toHaveLength(1);
    expect(page.querySelectorAll('.sc-feature')).toHaveLength(4);
    expect(page.querySelector('.sc-how p')).not.toBeNull();
    expect(page.querySelector('.sc-try')).toBeNull(); // no examples: they need your own file
    expect(page.querySelectorAll('.sc-related-link')).toHaveLength(8);
  });
});

describe('PDF tools', () => {
  it.each([
    ['pdf-create', 'Create PDF from text and images', 'Create PDF'],
    ['pdf-merge', 'Merge or split PDF files', 'Merge selected PDFs'],
    ['pdf-tools', 'Reorder, rotate or remove pages', 'Process PDF'],
    ['pdf-compress', 'Reduce PDF file size', 'Optimize and download PDF'],
  ])('%s has a form card, a result card and site buttons', (id, formTitle, button) => {
    const root = open(`/tool/${id}/`);
    const page = $(root, '.sc-page .pdf-tool');
    expect(title($(page, '.sc-form'))).toBe(formTitle);
    expect(title($(page, '.sc-result'))).toBe('Your PDF');
    const btn = $<HTMLButtonElement>(page, '.sc-form .form-actions button');
    expect(btn.textContent).toBe(button);
    expect(btn.className).toBe('btn btn-primary');
    expect($(page, '.sc-result .result-empty').hidden).toBe(false);
    expect(root.querySelectorAll('.sc-feature')).toHaveLength(4);
    expect(root.querySelectorAll('.sc-how p')).toHaveLength(3);
  });

  it('shows the page range only for "Extract page range"', () => {
    const root = open('/tool/pdf-merge/');
    const range = $(root, '#pdf-merge-range').closest('.field') as HTMLElement;
    expect(range.hidden).toBe(true);
    const select = $<HTMLSelectElement>(root, '#pdf-merge-operation');
    select.value = 'split';
    select.dispatchEvent(new Event('change'));
    expect(range.hidden).toBe(false);
  });

  it('asks for a file before processing', () => {
    const root = open('/tool/pdf-compress/');
    $<HTMLButtonElement>(root, '.sc-form .form-actions button').click();
    expect($(root, '.sc-result [role="status"]').textContent).toBe(
      'Choose at least one file first.',
    );
    expect($(root, '.sc-result .result-empty').hidden).toBe(true);
  });

  it('has Bangla page text', () => {
    localStorage.setItem('nguh.lang', 'bn');
    const root = open('/tool/pdf-tools/');
    expect(title($(root, '.sc-result'))).toBe('আপনার PDF');
    expect($(root, '.sc-uses h2').textContent).toBe('যে কাজে লাগে');
  });
});

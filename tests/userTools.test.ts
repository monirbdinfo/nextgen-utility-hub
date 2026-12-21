import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FAVORITES_KEY,
  RECENT_KEY,
  RECENT_MAX,
  clearRecent,
  getFavorites,
  getRecent,
  isFavorite,
  recordVisit,
  toggleFavorite,
} from '../src/lib/userTools';
import { mountApp } from '../src/ui/app';

beforeEach(() => localStorage.clear());

describe('favourite and recent tools storage', () => {
  it('toggles favourites in order and keeps only tool ids', () => {
    expect(toggleFavorite('emi-calculator')).toBe(true);
    expect(toggleFavorite('age-calculator')).toBe(true);
    expect(getFavorites()).toEqual(['emi-calculator', 'age-calculator']);
    expect(isFavorite('emi-calculator')).toBe(true);
    expect(toggleFavorite('emi-calculator')).toBe(false);
    expect(getFavorites()).toEqual(['age-calculator']);
    expect(localStorage.getItem(FAVORITES_KEY)).toBe('["age-calculator"]');
  });

  it('keeps the latest visits first, without repeats, up to the limit', () => {
    const ids = [
      'age-calculator',
      'emi-calculator',
      'text-counter',
      'unit-converter',
      'taka-in-words',
      'digit-converter',
      'image-compressor',
    ];
    for (const id of ids) recordVisit(id);
    recordVisit('text-counter');
    const recent = getRecent();
    expect(recent).toHaveLength(RECENT_MAX);
    expect(recent[0]).toBe('text-counter');
    expect(new Set(recent).size).toBe(recent.length);
    expect(recent).not.toContain('age-calculator');
    clearRecent();
    expect(getRecent()).toEqual([]);
  });

  it('ignores broken, unknown and duplicate stored values', () => {
    localStorage.setItem(FAVORITES_KEY, '{not json');
    expect(getFavorites()).toEqual([]);
    localStorage.setItem(
      RECENT_KEY,
      JSON.stringify(['nope', 5, 'emi-calculator', 'emi-calculator']),
    );
    expect(getRecent()).toEqual(['emi-calculator']);
    recordVisit('does-not-exist');
    expect(getRecent()).toEqual(['emi-calculator']);
  });
});

describe('favourites in the app', () => {
  let dispose: (() => void) | null = null;
  beforeEach(() => {
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  });
  afterEach(() => {
    dispose?.();
    dispose = null;
  });
  function mount(path: string): HTMLElement {
    history.replaceState(null, '', path);
    document.body.innerHTML = '<div id="app"></div>';
    const root = document.getElementById('app') as HTMLElement;
    dispose = mountApp(root);
    return root;
  }

  it('hides "Your tools" until a tool has been used', () => {
    const root = mount('/');
    expect((root.querySelector('#my-tools') as HTMLElement).hidden).toBe(true);
  });

  it('remembers visits and favourites and lists them on the home page', () => {
    let root = mount('/tool/emi-calculator/');
    const fav = root.querySelector('#fav-btn') as HTMLButtonElement;
    expect(fav.getAttribute('aria-pressed')).toBe('false');
    fav.click();
    expect(fav.getAttribute('aria-pressed')).toBe('true');
    dispose?.();
    root = mount('/tool/text-counter/');
    dispose?.();
    root = mount('/');
    const mine = root.querySelector('#my-tools') as HTMLElement;
    expect(mine.hidden).toBe(false);
    const names = (sel: string) =>
      [...mine.querySelectorAll(`${sel} a`)].map((a) => a.textContent?.trim());
    expect(names('.my-favorites')).toEqual(['Loan EMI Calculator']);
    // A favourite is not repeated under "Recently used".
    expect(names('.my-recent')).toEqual(['Word & Character Counter']);
    (mine.querySelector('.my-tools-clear') as HTMLButtonElement).click();
    expect(mine.querySelector('.my-recent')).toBeNull();
    expect(names('.my-favorites')).toEqual(['Loan EMI Calculator']);
  });
});

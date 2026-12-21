import { describe, expect, it } from 'vitest';
import {
  basePath,
  currentRoute,
  parseHash,
  parsePath,
  routePath,
  toHash,
  toHref,
} from '../src/router/router';

describe('router', () => {
  it('treats empty hashes and #/ as home', () => {
    expect(parseHash('')).toEqual({ name: 'home' });
    expect(parseHash('#')).toEqual({ name: 'home' });
    expect(parseHash('#/')).toEqual({ name: 'home' });
  });

  it('parses valid category routes', () => {
    expect(parseHash('#/category/files')).toEqual({ name: 'category', id: 'files' });
    expect(parseHash('#/category/jobs/')).toEqual({ name: 'category', id: 'jobs' });
  });

  it('falls back to home for unknown routes', () => {
    expect(parseHash('#/category/nope')).toEqual({ name: 'home' });
    expect(parseHash('#/tool/does-not-exist')).toEqual({ name: 'home' });
    expect(parseHash('#/tool/age-calculator/extra')).toEqual({ name: 'home' });
    expect(parseHash('#/category/files/extra')).toEqual({ name: 'home' });
  });

  it('parses routes for available tools', () => {
    expect(parseHash('#/tool/age-calculator')).toEqual({ name: 'tool', id: 'age-calculator' });
    expect(toHash({ name: 'tool', id: 'taka-in-words' })).toBe('#/tool/taka-in-words');
  });

  it('ignores plain in-page anchors', () => {
    expect(parseHash('#main')).toBeNull();
    expect(parseHash('#about')).toBeNull();
  });

  it('round-trips routes', () => {
    expect(toHash({ name: 'home' })).toBe('#/');
    expect(parseHash(toHash({ name: 'category', id: 'network' }))).toEqual({
      name: 'category',
      id: 'network',
    });
  });
});

describe('clean path routes', () => {
  it('finds the site base on the custom domain and on the GitHub Pages sub-path', () => {
    expect(basePath('/')).toBe('/');
    expect(basePath('/index.html')).toBe('/');
    expect(basePath('/tool/age-calculator/')).toBe('/');
    expect(basePath('/category/files/')).toBe('/');
    expect(basePath('/nextgen-utility-hub/')).toBe('/nextgen-utility-hub/');
    expect(basePath('/nextgen-utility-hub/tool/emi-calculator/')).toBe('/nextgen-utility-hub/');
    expect(basePath('/nextgen-utility-hub/category/jobs')).toBe('/nextgen-utility-hub/');
    expect(basePath('/nextgen-utility-hub/index.html')).toBe('/nextgen-utility-hub/');
  });

  it('parses paths under the base', () => {
    expect(parsePath('/tool/age-calculator/', '/')).toEqual({ name: 'tool', id: 'age-calculator' });
    expect(parsePath('/x/category/files/', '/x/')).toEqual({ name: 'category', id: 'files' });
    expect(parsePath('/x/', '/x/')).toEqual({ name: 'home' });
    expect(parsePath('/x', '/x/')).toEqual({ name: 'home' });
    expect(parsePath('/x/tool/nope/', '/x/')).toEqual({ name: 'home' });
    expect(parsePath('/other/tool/age-calculator/', '/x/')).toBeNull();
  });

  it('builds links under the current base', () => {
    history.replaceState(null, '', '/nextgen-utility-hub/tool/age-calculator/');
    expect(toHref({ name: 'tool', id: 'emi-calculator' })).toBe(
      '/nextgen-utility-hub/tool/emi-calculator/',
    );
    expect(toHref({ name: 'home' })).toBe('/nextgen-utility-hub/');
    expect(routePath({ name: 'category', id: 'jobs' })).toBe('category/jobs/');
    history.replaceState(null, '', '/');
  });

  it('prefers a legacy hash route and flags it for rewriting', () => {
    history.replaceState(null, '', '/#/tool/taka-in-words');
    expect(currentRoute()).toEqual({ route: { name: 'tool', id: 'taka-in-words' }, legacy: true });
    history.replaceState(null, '', '/category/files/');
    expect(currentRoute()).toEqual({ route: { name: 'category', id: 'files' }, legacy: false });
    history.replaceState(null, '', '/');
  });
});

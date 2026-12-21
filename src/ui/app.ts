import { detectLang, t as translate } from '../i18n';
import { focusAndReveal, h } from '../lib/dom';
import { readPref, writePref } from '../lib/storage';
import { recordVisit } from '../lib/userTools';
import { getCategory, getTool, type Lang } from '../registry';
import {
  currentRoute,
  parseHash,
  parsePath,
  routePath,
  toHref,
  type Route,
} from '../router/router';
import type { AppContext, AppState, Theme } from './context';
import { createHeader, type HeaderHandle } from './header';
import { icon, type UiIcon } from './icons';
import { logoImage } from './logo';
import { createSidebar, type SidebarHandle } from './sidebar';
import { createSearch, type SearchHandle } from './search';
import { createToolkits, type ToolkitsHandle } from './toolkits';
import { createToolPage } from './toolPage';

export const LANG_KEY = 'nguh.lang';
export const THEME_KEY = 'nguh.theme';

function initialTheme(): Theme {
  const stored = readPref(THEME_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

/** Mounts the homepage into `root`. Returns a function that removes global listeners. */
export function mountApp(root: HTMLElement): () => void {
  const state: AppState = {
    lang: detectLang(readPref(LANG_KEY), navigator.language),
    theme: initialTheme(),
    route: currentRoute().route,
    query: '',
  };

  let header: HeaderHandle | null = null;
  let sidebar: SidebarHandle | null = null;
  let search: SearchHandle | null = null;
  let toolkits: ToolkitsHandle | null = null;
  let pendingFocus: string | null = null;
  let main: HTMLElement | null = null;
  /** Per-tool form values, kept in memory only (survives language switches, not reloads). */
  const toolMemo = new Map<string, Record<string, string>>();
  /** Per-tool in-memory objects (e.g. picked files); dropped when the user leaves the tool. */
  const toolSession = new Map<string, Map<string, unknown>>();
  /** Cleanups registered by the tool view currently on screen. */
  let cleanups: Array<() => void> = [];

  function runCleanups(): void {
    const pending = cleanups;
    cleanups = [];
    for (const fn of pending) {
      try {
        fn();
      } catch {
        /* a failing cleanup must not break navigation */
      }
    }
  }

  const ctx: AppContext = {
    state,
    t: (key, vars) => translate(state.lang, key, vars),
    navigate(route, focusId) {
      pendingFocus = focusId ?? null;
      const href = toHref(route);
      if (location.pathname !== href || location.hash) history.pushState(null, '', href);
      onRouteChange();
    },
    setLang(lang: Lang) {
      if (lang === state.lang) return;
      state.lang = lang;
      writePref(LANG_KEY, lang);
      renderShell();
      document.getElementById('lang-btn')?.focus();
    },
    setTheme(theme) {
      state.theme = theme;
      writePref(THEME_KEY, theme);
      applyDocumentState();
    },
  };
  const { t } = ctx;

  function applyDocumentState(): void {
    const doc = document.documentElement;
    doc.lang = state.lang;
    doc.dataset.theme = state.theme;
    const route = state.route;
    const page =
      route.name === 'category'
        ? getCategory(route.id)?.name[state.lang]
        : route.name === 'tool'
          ? getTool(route.id)?.name[state.lang]
          : undefined;
    document.title = page ? `${page} · ${t('siteName')}` : t('siteName');
  }

  function hero(searchEl: HTMLElement): HTMLElement {
    const features: Array<[UiIcon, 'f1' | 'f2' | 'f3', string]> = [
      ['lock', 'f1', 'feature-green'],
      ['bolt', 'f2', 'feature-blue'],
      ['code', 'f3', 'feature-purple'],
    ];
    return h(
      'section',
      { class: 'hero', 'aria-labelledby': 'hero-title' },
      h(
        'div',
        { class: 'hero-inner' },
        h(
          'div',
          { class: 'hero-main' },
          h(
            'h1',
            { id: 'hero-title', class: 'hero-title' },
            h('span', { class: 'hero-title-lead' }, t('heroTitleLead')),
            ' ',
            h('span', { class: 'hero-title-accent' }, t('heroTitleAccent')),
          ),
          h('p', { class: 'hero-text' }, t('heroText')),
          searchEl,
        ),
        heroArt(),
        h(
          'ul',
          { class: 'hero-features', role: 'list', 'aria-label': t('featuresLabel') },
          ...features.map(([name, key, tone]) =>
            h(
              'li',
              { class: `feature ${tone}` },
              h('span', { class: 'feature-icon' }, icon(name, 24)),
              h(
                'span',
                { class: 'feature-body' },
                h('strong', { class: 'feature-title' }, t(`${key}Title`)),
                h('span', { class: 'feature-text' }, t(`${key}Text`)),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /** Decorative laptop with the logo on screen and floating tool icons (wide screens only). */
  function heroArt(): HTMLElement {
    const tiles: Array<[UiIcon, string]> = [
      ['calculator', 'art-tile-1'],
      ['grid', 'art-tile-2'],
      ['network', 'art-tile-3'],
      ['image', 'art-tile-4'],
      ['shield', 'art-tile-5'],
    ];
    return h(
      'div',
      { class: 'hero-art', 'aria-hidden': 'true' },
      h(
        'div',
        { class: 'art-laptop' },
        h(
          'div',
          { class: 'art-screen' },
          logoImage('mark', 44),
          h('span', { class: 'art-name', lang: 'en' }, t('brandName')),
          h('span', { class: 'art-sub', lang: 'en' }, 'Utility Hub'),
        ),
        h('div', { class: 'art-base' }),
      ),
      ...tiles.map(([name, cls]) => h('span', { class: `art-tile ${cls}` }, icon(name, 22))),
    );
  }

  function about(): HTMLElement {
    const principles: Array<[UiIcon, 1 | 2 | 3 | 4, string]> = [
      ['shield', 1, 'principle-green'],
      ['doc', 2, 'principle-blue'],
      ['eye-off', 3, 'principle-purple'],
      ['users', 4, 'principle-orange'],
    ];
    return h(
      'section',
      { id: 'about', class: 'section', 'aria-labelledby': 'about-title' },
      h(
        'div',
        { class: 'about' },
        logoImage('full', 64, { className: 'about-logo' }),
        h(
          'div',
          { class: 'about-body' },
          h('h2', { id: 'about-title', class: 'about-title' }, t('aboutTitle')),
          h('p', { class: 'about-text' }, t('aboutText')),
        ),
        h(
          'ul',
          { class: 'principles', role: 'list' },
          ...principles.map(([name, n, tone]) =>
            h(
              'li',
              { class: tone },
              h('span', { class: 'principle-icon' }, icon(name, 18)),
              h(
                'span',
                { class: 'principle-body' },
                h('strong', {}, t(`principle${n}`)),
                h('span', {}, t(`principle${n}Text`)),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /** Fill <main> for the current route: a tool page, or the home view (hero, toolkits, about). */
  function renderMain(): void {
    if (!main) return;
    runCleanups();
    const route = state.route;
    const tool = route.name === 'tool' ? getTool(route.id) : undefined;
    // One search box: in the hero on the home view, in the header on tool pages.
    search = createSearch(ctx);
    if (tool) {
      toolkits = null;
      header?.setSearch(search.el);
      let memo = toolMemo.get(tool.id);
      if (!memo) toolMemo.set(tool.id, (memo = {}));
      let session = toolSession.get(tool.id);
      if (!session) toolSession.set(tool.id, (session = new Map()));
      const onCleanup = (fn: () => void): void => void cleanups.push(fn);
      recordVisit(tool.id);
      main.replaceChildren(createToolPage(ctx, tool, { memo, session, onCleanup }));
      return;
    }
    header?.setSearch(null);
    toolkits = createToolkits(ctx);
    main.replaceChildren(hero(search.el), toolkits.mine, toolkits.el, toolkits.featured, about());
  }

  function renderShell(): void {
    header?.destroy();
    sidebar = createSidebar(ctx);
    sidebar.setRoute(state.route);
    header = createHeader(ctx, sidebar.el);
    applyDocumentState();
    main = h('main', { id: 'main', tabindex: '-1' });
    renderMain();

    root.replaceChildren(
      h('a', { class: 'skip-link', href: '#main' }, t('skipLink')),
      header.el,
      h(
        'div',
        { class: 'shell' },
        sidebar.el,
        h(
          'div',
          { class: 'shell-main' },
          main,
          h(
            'footer',
            { class: 'footer' },
            h(
              'div',
              { class: 'footer-inner' },
              h(
                'span',
                {},
                `© 2026 `,
                h('span', { lang: 'en' }, t('brandName')),
                ` · ${t('siteName')}`,
              ),
              h('span', {}, t('footer')),
            ),
          ),
        ),
      ),
    );
  }

  function onRouteChange(initial = false): void {
    if (location.hash && !location.hash.startsWith('#/') && parseHash(location.hash) === null)
      return; // plain in-page anchor, not a route
    const { route: next, legacy } = currentRoute();
    // An old `#/tool/<id>` link: show the clean path instead, without a new history entry.
    if (legacy) history.replaceState(null, '', toHref(next));
    const prev: Route = state.route;
    const changed = routePath(next) !== routePath(prev);
    // Same route again (a stray hashchange or popstate): keep the view and the focus as they are.
    if (!changed && !initial && !pendingFocus && main?.hasChildNodes()) return;
    state.route = next;
    sidebar?.setRoute(next);
    // Leaving a tool drops its in-memory objects (picked files, results).
    if (prev.name === 'tool' && changed) toolSession.delete(prev.id);
    applyDocumentState();
    // Tool pages replace the home view; home ↔ category only updates it in place.
    if (next.name === 'tool' || prev.name === 'tool') {
      if (changed || !main?.hasChildNodes()) renderMain();
    } else {
      toolkits?.update();
      search?.refresh();
    }

    const focusTarget = pendingFocus ? focusableFor(pendingFocus) : null;
    pendingFocus = null;
    if (focusTarget) {
      focusAndReveal(focusTarget);
    } else if (next.name === 'tool') {
      const title = document.getElementById('tool-title');
      if (initial || !title) window.scrollTo?.(0, 0);
      else if (changed) focusAndReveal(title);
    } else if (prev.name === 'tool' && next.name === 'home' && main) {
      focusAndReveal(main); // leaving a tool for home: start at the top
    } else if (initial) {
      if (next.name === 'category' && toolkits) focusAndReveal(toolkits.el, { focus: false });
    } else if (changed && toolkits) {
      // Keep focus on the chip the user just pressed; otherwise move it to the new view's heading.
      const fromChip = toolkits.chipNav.contains(document.activeElement);
      const target = toolkits.heading();
      if (fromChip) focusAndReveal(toolkits.el, { focus: false });
      else if (target) focusAndReveal(target);
    }
  }

  // In-page anchors (#main, #about, #toolkits) scroll and move focus without
  // touching the hash, so the current route is preserved in the URL.
  const onClick = (e: MouseEvent): void => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!link || !root.contains(link) || link.target || link.hasAttribute('download')) return;
    const href = link.getAttribute('href') ?? '';
    if (!href.startsWith('#')) {
      // A link to one of the app's own routes: change the view without reloading the page.
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.hash) return;
      const route = parsePath(url.pathname);
      if (!route || toHref(route) !== url.pathname) return;
      e.preventDefault();
      const toHome = route.name === 'home';
      ctx.navigate(route, toHome && link.classList.contains('brand') ? 'main' : undefined);
      return;
    }
    if (href.startsWith('#/')) return; // legacy route: the hashchange listener handles it
    const id = href.slice(1);
    const target = focusableFor(id);
    e.preventDefault();
    if (target) focusAndReveal(target);
    // The section lives on the home view (e.g. "About" clicked on a tool page): go home first.
    else if (id === 'toolkits' || id === 'about') ctx.navigate({ name: 'home' }, id);
  };

  /** Element to focus for an id: a section's heading, or the element itself. */
  function focusableFor(id: string): HTMLElement | null {
    const target = document.getElementById(id);
    if (!target) return null;
    const heading = target.matches('section') ? target.querySelector<HTMLElement>('h2') : null;
    return heading ?? target;
  }

  const onKeydown = (e: KeyboardEvent): void => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const el = document.activeElement;
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return;
    if (el instanceof HTMLElement && el.isContentEditable) return;
    e.preventDefault();
    search?.input.focus();
  };

  const onHashChange = (): void => onRouteChange();
  const onPopState = (): void => onRouteChange();

  renderShell();
  onRouteChange(true);
  window.addEventListener('hashchange', onHashChange);
  window.addEventListener('popstate', onPopState);
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKeydown);

  return () => {
    runCleanups();
    toolSession.clear();
    header?.destroy();
    window.removeEventListener('hashchange', onHashChange);
    window.removeEventListener('popstate', onPopState);
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKeydown);
  };
}

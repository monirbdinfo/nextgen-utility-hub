import { getTool, isCategoryId, type CategoryId } from '../registry';

export type Route =
  { name: 'home' } | { name: 'category'; id: CategoryId } | { name: 'tool'; id: string };

/**
 * Routes are clean paths: `<base>`, `<base>category/<id>/` and `<base>tool/<id>/`, where
 * `<base>` is the folder the site is served from (`/` on the custom domain,
 * `/nextgen-utility-hub/` on GitHub Pages). The build writes a real HTML file for every
 * route (see build/seo-pages.mjs), so each path works when opened directly and search
 * engines see its own title and description.
 *
 * The older hash routes (`#/tool/<id>`) are still understood, so existing links and
 * bookmarks keep working; the app replaces them with the clean path.
 */

/** Parses the route part of a path, relative to the site base (`tool/x/`, `category/y`). */
export function parseRoutePath(rel: string): Route {
  const parts = rel.split('/').filter(Boolean);
  if (parts.length === 2 && parts[1]) {
    const [kind, id] = parts as [string, string];
    if (kind === 'category' && isCategoryId(id)) return { name: 'category', id };
    if (kind === 'tool' && getTool(id)?.status === 'available') return { name: 'tool', id };
  }
  return { name: 'home' };
}

/**
 * Legacy hash routes: `#/`, `#/category/<id>` and `#/tool/<id>`. A tool route only
 * resolves for tools whose status is `available`; anything else falls back to home. Plain
 * fragments such as `#main` or `#about` are in-page anchors, not routes, and return `null`.
 */
export function parseHash(hash: string): Route | null {
  if (!hash.startsWith('#/')) return hash === '' || hash === '#' ? { name: 'home' } : null;
  return parseRoutePath(hash.slice(2));
}

export function toHash(route: Route): string {
  if (route.name === 'category') return `#/category/${route.id}`;
  if (route.name === 'tool') return `#/tool/${route.id}`;
  return '#/';
}

/** Route path relative to the site base: `''`, `category/<id>/` or `tool/<id>/`. */
export function routePath(route: Route): string {
  if (route.name === 'category') return `category/${route.id}/`;
  if (route.name === 'tool') return `tool/${route.id}/`;
  return '';
}

const ROUTE_TAIL = /(?:^|\/)(?:tool|category)\/[^/]+\/?$/;

/**
 * The site's base path, worked out from a page path: everything before a trailing
 * `tool/<id>/` or `category/<id>/`, without `index.html`. Always ends with `/`.
 */
export function basePath(pathname: string): string {
  let p = pathname.replace(/index\.html$/, '');
  const m = ROUTE_TAIL.exec(p);
  if (m) p = p.slice(0, m.index + (m[0].startsWith('/') ? 1 : 0));
  if (!p.endsWith('/')) p = p.replace(/[^/]*$/, '');
  return p || '/';
}

/** Base path of the page that is open now. */
export function appBase(): string {
  return basePath(location.pathname);
}

/** Absolute URL of the site base, for files served next to the app (OCR, latency probe). */
export function appBaseUrl(): string {
  return new URL(appBase(), location.href).href;
}

/** Link target for a route: an absolute path under the site base. */
export function toHref(route: Route): string {
  return appBase() + routePath(route);
}

/** Route of a URL path, or `null` when the path is not under the site base. */
export function parsePath(pathname: string, base = appBase()): Route | null {
  const p = pathname.replace(/index\.html$/, '');
  if (!p.startsWith(base) && `${p}/` !== base) return null;
  return parseRoutePath(p.slice(base.length));
}

/**
 * The route for the current location. A legacy hash route wins (old links), then the path.
 * `legacy` is true when the URL should be rewritten to the clean path.
 */
export function currentRoute(): { route: Route; legacy: boolean } {
  const fromHash = location.hash.startsWith('#/') ? parseHash(location.hash) : null;
  if (fromHash) return { route: fromHash, legacy: true };
  return { route: parsePath(location.pathname) ?? { name: 'home' }, legacy: false };
}

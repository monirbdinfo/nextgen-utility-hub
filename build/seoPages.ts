// Vite plugin that writes one real HTML page per route, so that clean URLs such as
// `/tool/age-calculator/` open directly on static hosting (GitHub Pages) and every page has its
// own title, description, canonical URL, social preview tags and structured data for search
// engines. It also writes sitemap.xml, robots.txt and 404.html.
//
// Only build-time code: it uses the registry data and Rollup's emitFile, no Node.js APIs.
import type { Plugin } from 'vite';
import type { Category, Tool } from '../src/registry/types';

export interface SeoOptions {
  /** Absolute site URL with a trailing slash, used for canonical URLs and the sitemap. */
  siteUrl: string;
  tools: readonly Tool[];
  categories: readonly Category[];
  /** Date for the sitemap's lastmod, YYYY-MM-DD. */
  lastmod?: string;
}

export interface PageMeta {
  /** Path relative to the site root: '' (home), 'tool/<id>/' or 'category/<id>/'. */
  path: string;
  title: string;
  description: string;
  /** Crawlable page body shown until the app starts (and to crawlers that run no script). */
  body: string;
  jsonLd: object[];
}

const SITE_NAME = 'NextGen Utility Hub';
const OG_IMAGE = 'og-image.jpg';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** JSON for a <script> element: `<` is escaped so the text can never close the element. */
function scriptJson(value: object): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

/** Builds the metadata of every page: home, each toolkit and each available tool. */
export function buildPages(opts: SeoOptions): PageMeta[] {
  const { siteUrl, tools, categories } = opts;
  const available = tools.filter((t) => t.status === 'available' && t.route);
  const crumb = (items: Array<[string, string]>): object => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: siteUrl + path,
    })),
  });

  const home: PageMeta = {
    path: '',
    title: `${SITE_NAME} · Free Bangla & English online tools`,
    description: `Free, privacy-first online tools in Bangla and English: ${available.length} calculators, converters, image, PDF, job application and network tools that run in your browser. বাংলা ও ইংরেজিতে ফ্রি অনলাইন টুল।`,
    body:
      `<h1>${SITE_NAME}</h1><p>Free, privacy-first online tools in Bangla and English. বাংলা ও ইংরেজিতে ফ্রি অনলাইন টুল।</p>` +
      `<ul>${categories
        .map(
          (c) =>
            `<li><a href="category/${c.id}/">${escapeHtml(c.name.en)} · ${escapeHtml(c.name.bn)}</a></li>`,
        )
        .join('')}</ul>`,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: siteUrl,
        inLanguage: ['en', 'bn'],
        publisher: { '@type': 'Organization', name: 'NextGen Tech BD' },
      },
    ],
  };

  const categoryPages = categories.map((c): PageMeta => {
    const list = available.filter((t) => t.category === c.id);
    return {
      path: `category/${c.id}/`,
      title: `${c.name.en} (${c.name.bn}) · ${SITE_NAME}`,
      description: `${c.description.en} ${c.description.bn}`,
      body:
        `<h1>${escapeHtml(c.name.en)} · ${escapeHtml(c.name.bn)}</h1>` +
        `<p>${escapeHtml(c.description.en)}</p><p lang="bn">${escapeHtml(c.description.bn)}</p>` +
        `<ul>${list
          .map(
            (t) =>
              `<li><a href="../../tool/${t.id}/">${escapeHtml(t.name.en)} · ${escapeHtml(t.name.bn)}</a></li>`,
          )
          .join('')}</ul><p><a href="../../">${SITE_NAME}</a></p>`,
      jsonLd: [
        crumb([
          [SITE_NAME, ''],
          [c.name.en, `category/${c.id}/`],
        ]),
      ],
    };
  });

  const toolPages = available.map((t): PageMeta => {
    const c = categories.find((x) => x.id === t.category);
    const path = `tool/${t.id}/`;
    return {
      path,
      title: `${t.name.en} (${t.name.bn}) · ${SITE_NAME}`,
      description: `${t.description.en} ${t.description.bn}`,
      body:
        `<h1>${escapeHtml(t.name.en)} · ${escapeHtml(t.name.bn)}</h1>` +
        `<p>${escapeHtml(t.description.en)}</p><p lang="bn">${escapeHtml(t.description.bn)}</p>` +
        (c ? `<p><a href="../../category/${c.id}/">${escapeHtml(c.name.en)}</a></p>` : '') +
        `<p><a href="../../">${SITE_NAME}</a></p>`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: t.name.en,
          alternateName: t.name.bn,
          description: t.description.en,
          url: siteUrl + path,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any (runs in a web browser)',
          inLanguage: ['en', 'bn'],
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        crumb([
          [SITE_NAME, ''],
          ...(c ? [[c.name.en, `category/${c.id}/`] as [string, string]] : []),
          [t.name.en, path],
        ]),
      ],
    };
  });

  return [home, ...categoryPages, ...toolPages];
}

/**
 * Turns the built index.html into the page for `meta`: relative asset URLs are rewritten for
 * the page's folder depth, and the head gets the page's own tags.
 */
export function renderPage(template: string, meta: PageMeta, siteUrl: string): string {
  const depth = meta.path.split('/').filter(Boolean).length;
  const up = depth ? '../'.repeat(depth) : './';
  const url = siteUrl + meta.path;
  const title = escapeHtml(meta.title);
  const desc = escapeHtml(meta.description);
  const head = [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${siteUrl}${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:locale:alternate" content="bn_BD" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...meta.jsonLd.map((j) => `<script type="application/ld+json">${scriptJson(j)}</script>`),
  ].join('\n    ');

  let html = template;
  if (depth) html = html.replace(/(\s(?:src|href)=")\.\//g, `$1${up}`);
  html = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${desc}" />`,
    )
    .replace('</head>', `  ${head}\n  </head>`)
    .replace(
      /<div id="app"><\/div>/,
      `<div id="app"><div class="seo-fallback">${meta.body}</div></div>`,
    );
  return html;
}

export function sitemap(pages: readonly PageMeta[], siteUrl: string, lastmod?: string): string {
  const urls = pages
    .map(
      (p) =>
        `  <url><loc>${escapeHtml(siteUrl + p.path)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robots(siteUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`;
}

/**
 * GitHub Pages serves this for any unknown path. It sends the visitor to the home page of the
 * site the path belongs to (the custom domain root or the /nextgen-utility-hub/ sub-path).
 */
export function notFoundPage(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>Page not found · ${SITE_NAME}</title>
    <script>
      (function () {
        var p = location.pathname;
        var m = /^(.*?\\/)(?:tool|category)\\//.exec(p);
        var base = m ? m[1] : p.indexOf('/nextgen-utility-hub/') === 0 ? '/nextgen-utility-hub/' : '/';
        location.replace(base);
      })();
    </script>
  </head>
  <body>
    <p>Page not found. <a href="/">Go to ${SITE_NAME}</a> · পেজটি পাওয়া যায়নি।</p>
  </body>
</html>
`;
}

export function seoPages(opts: SeoOptions): Plugin {
  return {
    name: 'seo-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const entry = bundle['index.html'];
      if (!entry || entry.type !== 'asset') return;
      const template = String(entry.source);
      const pages = buildPages(opts);
      for (const page of pages) {
        const html = renderPage(template, page, opts.siteUrl);
        if (page.path === '') entry.source = html;
        else this.emitFile({ type: 'asset', fileName: `${page.path}index.html`, source: html });
      }
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: sitemap(pages, opts.siteUrl, opts.lastmod),
      });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots(opts.siteUrl) });
      this.emitFile({ type: 'asset', fileName: '404.html', source: notFoundPage() });
    },
  };
}

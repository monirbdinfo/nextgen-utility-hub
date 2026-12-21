import { describe, expect, it } from 'vitest';
import {
  buildPages,
  escapeHtml,
  notFoundPage,
  renderPage,
  robots,
  sitemap,
} from '../build/seoPages';
import { categories, tools } from '../src/registry';

const SITE = 'https://tools.example.org/';
const TEMPLATE = `<!doctype html>
<html lang="en">
  <head>
    <meta
      name="description"
      content="old"
    />
    <title>Old</title>
    <script type="module" crossorigin src="./assets/index.js"></script>
    <link rel="stylesheet" crossorigin href="./assets/index.css">
    <link rel="manifest" href="./manifest.webmanifest" />
  </head>
  <body>
    <div id="app"></div>
  </body>
</html>`;

describe('SEO pages', () => {
  const pages = buildPages({ siteUrl: SITE, tools, categories });
  const available = tools.filter((t) => t.status === 'available');

  it('has one page for home, each toolkit and each available tool, and nothing else', () => {
    expect(pages).toHaveLength(1 + categories.length + available.length);
    const paths = pages.map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const t of available) expect(paths).toContain(`tool/${t.id}/`);
    for (const t of tools.filter((x) => x.status !== 'available'))
      expect(paths).not.toContain(`tool/${t.id}/`);
  });

  it('gives every page a unique title and a description in both languages', () => {
    const titles = pages.map((p) => p.title);
    expect(new Set(titles).size).toBe(titles.length);
    const age = pages.find((p) => p.path === 'tool/age-calculator/')!;
    expect(age.title).toBe('Age Calculator (বয়স ক্যালকুলেটর) · NextGen Utility Hub');
    expect(age.description).toContain('exact age');
    expect(age.description).toContain('বয়স');
  });

  it('rewrites asset paths for the folder depth and adds the page tags', () => {
    const page = pages.find((p) => p.path === 'tool/emi-calculator/')!;
    const html = renderPage(TEMPLATE, page, SITE);
    expect(html).toContain('src="../../assets/index.js"');
    expect(html).toContain('href="../../assets/index.css"');
    expect(html).toContain('href="../../manifest.webmanifest"');
    expect(html).not.toContain('"./assets');
    expect(html).toContain(`<link rel="canonical" href="${SITE}tool/emi-calculator/" />`);
    expect(html).toContain(`<meta property="og:image" content="${SITE}og-image.jpg" />`);
    expect(html).toContain('<title>Loan EMI Calculator');
    expect(html).not.toContain('content="old"');
    expect(html.match(/name="description"/g)).toHaveLength(1);
    expect(html).toContain('<div id="app"><div class="seo-fallback"><h1>Loan EMI Calculator');
    const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(
      (m) => JSON.parse(m[1]!),
    );
    expect(ld.map((j) => j['@type'])).toEqual(['WebApplication', 'BreadcrumbList']);
    expect(ld[1].itemListElement).toHaveLength(3);
  });

  it('keeps ./ paths on the home page', () => {
    const html = renderPage(TEMPLATE, pages[0]!, SITE);
    expect(html).toContain('src="./assets/index.js"');
    expect(html).toContain(`<link rel="canonical" href="${SITE}" />`);
  });

  it('escapes text so it cannot break out of attributes or scripts', () => {
    expect(escapeHtml('a "b" <c> & d')).toBe('a &quot;b&quot; &lt;c&gt; &amp; d');
    const html = renderPage(
      TEMPLATE,
      {
        path: 'x/y/',
        title: 'T"<',
        description: 'D</script>',
        body: '',
        jsonLd: [{ a: '</script>' }],
      },
      SITE,
    );
    expect(html).toContain('<title>T&quot;&lt;</title>');
    expect(html).not.toMatch(/"a":"<\/script>"/);
  });

  it('writes a sitemap, robots.txt and a 404 page', () => {
    const xml = sitemap(pages, SITE, '2026-12-21');
    expect(xml.match(/<url>/g)).toHaveLength(pages.length);
    expect(xml).toContain(`<loc>${SITE}tool/age-calculator/</loc><lastmod>2026-12-21</lastmod>`);
    expect(robots(SITE)).toContain(`Sitemap: ${SITE}sitemap.xml`);
    expect(notFoundPage()).toContain('noindex');
  });
});

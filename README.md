# NextGen Utility Hub

An open-source, static-first utility platform in **Bangla and English**. Everything runs in
your browser: no backend, no analytics, no uploads.

Repository: <https://github.com/monirbdinfo/nextgen-utility-hub>

Website: <https://tools.nextgentechbd.com/>, deployed from
`main` by GitHub Actions (first successful deployment: 2 October 2026). Changes on other
branches appear there only after they are merged into `main`. See [Deployment](#deployment).

## Status: all registry tools available

All 70 registry tools are **Available**. Some of them are deliberately limited where a browser
or the available data cannot do more (each tool page says how). See
[docs/PROJECT_ROADMAP.md](docs/PROJECT_ROADMAP.md). The table below lists the early tools; the
full list is in the roadmap and on the site.

| Available now (run entirely in your browser)                                                  | Toolkit              |
| --------------------------------------------------------------------------------------------- | -------------------- |
| Age Calculator — age in years/months/days, next birthday                                      | General Utilities    |
| Date Difference — Y/M/D, total days, inclusive option                                         | General Utilities    |
| Loan EMI Calculator — installment, total repayment and interest (estimate)                    | General Utilities    |
| Word & Character Counter — characters, words, sentences, lines, paragraphs, reading time      | General Utilities    |
| Bangla ⇄ English Digits — digits only, all other text preserved                               | Bangla Number & Text |
| Number to Words — Bangla and English, lakh/crore or million                                   | Bangla Number & Text |
| Taka in Words — Taka and poisha, cheque style, never rounds                                   | Bangla Number & Text |
| Date Text Formatter — numeric, Bangla/English text, date in words                             | Bangla Number & Text |
| Unicode Text Cleaner — spaces, blank lines, hidden characters, optional NFC/NFKC; Bangla-safe | Bangla Number & Text |
| Image Resizer — JPEG/PNG/WebP to exact pixels, aspect lock, presets; processed on-device      | Privacy-First Files  |
| Image Cropper — drag or type a crop, aspect presets, keyboard control; exact pixels as PNG    | Privacy-First Files  |
| Image Compressor — quality slider or target size, JPEG/WebP/PNG, honest size comparison       | Privacy-First Files  |
| Image Converter — JPEG ⇄ PNG ⇄ WebP at the original size; verified output format              | Privacy-First Files  |
| Photo & Signature Resizer — exact pixel size, crop or white padding (no stretching), KB limit | Privacy-First Files  |
| Bijoy ⇄ Unicode Converter — SutonnyMJ text to Unicode and back; reph, vowel signs, conjuncts  | Bangla Number & Text |
| Land Measurement Converter — decimal, katha, bigha, acre, chhatak, sq ft, sq m, hectare       | General Utilities    |

Platform features: NextGen Tech BD app shell (logo header, left sidebar with all toolkits
that becomes a drawer on small screens, site search in the hero on the home page and in the
header on tool pages), home page with toolkit cards, featured tools and an About strip,
Bangla/English toggle (persisted, sets `<html lang>`), light/dark theme, keyboard-accessible
search, clean URLs (`/tool/<id>/`) with a prerendered page per route for search engines,
installable app that works offline (PWA), favourite and recently used tools, typed central
registry. Calculation conventions, rounding rules and limitations are in
[docs/TOOLS.md](docs/TOOLS.md).

Not available yet: recruiter-specific photo/signature presets (no verified official source yet).

Some tools use the internet, only when you press their button, and each one says before use
what is sent and to whom:

- **Cloudflare:** IP Lookup, IP to Hostname, DNS Lookup, Domain to IP, the BIMI Checker and the
  IPv6 Compatibility Checker (Cloudflare DNS); the Internet Speed Test (test data). What Is My
  ISP, IP Location Lookup and IP Blacklist Check also go through Cloudflare DNS, which asks Team
  Cymru's IP-to-ASN service or five named DNS blocklists on the visitor's behalf.
- **This site's own server:** the Latency check.
- **IANA and the responsible registry (RDAP):** IP WHOIS, IPv6 WHOIS and Domain Name Search.
- **Globalping** (public measurement network): Ping IPv4, Ping IPv6 and Traceroute. Browsers
  cannot send ping or traceroute probes, so these run on Globalping's probes, not on the
  visitor's device, and the page says so.

Reverse Image Search only builds links to search providers; it sends nothing itself and never
uploads a picture. The BIN Checker works offline and accepts only the first 6 to 8 digits of a
card. All other tools run without any network request.

## Toolkits

1. General Utilities
2. Job Application Toolkit
3. Bangla Number & Text Toolkit
4. Privacy-First File Tools
5. Network & IT Diagnostic Toolkit

## Getting started

Requires Node.js 20+ (CI uses 22).

```bash
npm install
npm run dev          # dev server at http://localhost:5173
npm run build        # typecheck + production build into dist/
npm run preview      # serve the production build
```

## Quality checks

```bash
npm run format:check # Prettier
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm test             # Vitest unit tests (jsdom), incl. WCAG contrast checks on tokens
npm run test:e2e     # Playwright tests in Chromium against the production build (all specs)
npm run test:e2e:cross # Image-tool and EXIF specs in Firefox and WebKit
```

Playwright needs browser builds. On a fresh machine run `npx playwright install chromium`
(and `npx playwright install firefox webkit` for the cross-browser specs) once. CI
(`.github/workflows/ci.yml`) runs all checks on pushes to `main` and on pull requests,
including a separate Firefox + WebKit job; the deploy workflow's gate runs Chromium only.
WebKit is Playwright's build of the Safari engine on Linux, not Safari itself.

## Deployment

The site is a static build published to GitHub Pages by
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

- **URL:** <https://monirbdinfo.github.io/nextgen-utility-hub/>. The first deployment
  (workflow run #1, 2 October 2026) succeeded; each later push to `main` redeploys.
- **When it runs:** on every push to `main`, or manually via _Actions → Deploy to GitHub Pages →
  Run workflow_. Both jobs are guarded with `if: github.ref == 'refs/heads/main'`, so a manual
  run started from any other branch is skipped and deploys nothing.
- **Gate:** the build job runs `format:check`, `lint`, `typecheck`, unit tests, the production
  build and the Playwright E2E tests. If any step fails, the deploy job does not run and the
  live site is left unchanged.
- **Output:** `dist/` is uploaded with `actions/upload-pages-artifact` and published with
  `actions/deploy-pages`. Source maps are published deliberately (open-source project).
- **Security:** official GitHub actions only, each pinned to a full commit SHA with its version
  noted in a comment. The workflow has no permissions by default; the build job gets
  `contents: read` and `pages: read`, and only the deploy job gets `pages: write` and
  `id-token: write`. No secrets are used. A deployment that is already running is never cancelled;
  a newer run waits for it (GitHub keeps only the latest waiting run).
- **Base path:** `vite.config.ts` uses `base: './'`, so asset URLs are relative and work under
  the `/nextgen-utility-hub/` sub-path. Every route has its own built page
  (`tool/<id>/index.html`, with asset paths rewritten for its folder), so deep links open
  directly; `404.html` sends unknown paths to the home page.
- **SEO:** canonical URLs, Open Graph tags and `sitemap.xml` use `https://tools.nextgentechbd.com/`.
  Build with `SITE_URL=https://example.org/ npm run build` to use another address.

### One-time repository settings (manual)

1. **Settings → Pages → Build and deployment → Source:** select **GitHub Actions**. While Pages
   is not enabled, the `configure-pages` step fails and nothing is deployed. If Pages is already
   enabled with "Deploy from a branch", switch it to **GitHub Actions** so this workflow is the
   site's source.
2. **Settings → Actions → General:** allow GitHub-owned actions (the default for public
   repositories).
3. **Settings → Environments → `github-pages`** (created by the first run): keep the deployment
   branch rule limited to `main`, so GitHub also enforces "deploy from `main` only".

## Routing

Clean paths with the History API. The build writes a real HTML file for each route
(`build/seoPages.ts`), so every URL works on static hosting without server rewrites and has
its own title, description, canonical link, Open Graph tags and JSON-LD:

| URL               | View                               |
| ----------------- | ---------------------------------- |
| `/`               | Home with all toolkits             |
| `/category/<id>/` | One toolkit and its tools          |
| `/tool/<id>/`     | A tool page (available tools only) |
| anything else     | Falls back to home                 |

Category ids: `general`, `jobs`, `bangla`, `files`, `network`, `productivity`. A URL for a
planned or unknown tool falls back to home. Old hash links (`#/tool/<id>`) still work: the app
opens the tool and replaces the address with the clean path. Plain fragments such as `#about`
are treated as in-page anchors, not routes. The build also writes `sitemap.xml` and
`robots.txt`.

## Offline use and installing (PWA)

`public/manifest.webmanifest` and the icons in `public/icons/` make the site installable; an
**Install app** button appears in the header when the browser offers it. `build/pwa.ts`
generates `sw.js`, which keeps the site's own files (every page and built asset) in Cache
Storage so tools open without a connection. Pages are fetched from the network first, so a new
deployment shows at once; the Image to Text language files are cached the first time they are
used. The service worker never handles requests to other hosts (the online network tools) and
never caches the latency probe. It stores no data entered into a tool.

## Accessibility

- Skip link, landmarks, logical heading order, visible focus rings.
- Search is an ARIA combobox: <kbd>/</kbd> focuses it, <kbd>↑</kbd>/<kbd>↓</kbd> move,
  <kbd>Enter</kbd> opens the tool’s toolkit, <kbd>Esc</kbd> clears. Result counts are announced.
- Mobile menu is a disclosure button; <kbd>Esc</kbd> or an outside click closes it and focus
  returns to the toggle.
- Focus moves to the new view’s heading after navigation.
- Colour tokens are checked for WCAG AA contrast in both themes (`tests/contrast.test.ts`).
- Respects `prefers-reduced-motion`.

## Project layout

```
src/
  calc/       Pure calculation modules (dates, EMI, digits, words, text cleaning, image sizes)
  registry/   Typed categories, tools, lookup and search
  router/     Hash route parsing
  i18n/       English/Bangla messages and helpers
  ui/         App shell, header, search combobox, toolkits view, tool page, icons
  ui/tools/   One view per available tool + shared form/result kit
  lib/        DOM, storage and canvas image helpers
  styles/     Design tokens (navy + teal), base and component CSS
tests/        Vitest unit tests (tests/calc/ for calculations)
e2e/          Playwright tests (desktop, mobile, GitHub Pages sub-path)
docs/         Roadmap, tool conventions, category audit, licensing
```

## Adding a tool

1. Add an entry to `src/registry/tools.ts` with English and Bangla text, English and Bangla
   search keywords and `status: 'planned'`.
2. Put the calculation in `src/calc/` as pure functions with unit tests.
3. Add a view in `src/ui/tools/` (use `kit.ts`) and register it in `src/ui/tools/index.ts`.
4. Only then set `status: 'available'` and `route: '#/tool/<id>'`. Tests fail if an
   available tool lacks a route or view, or if a planned tool has one.

## Privacy, security and limitations

- Static site: no server, accounts, cookies, analytics or external requests. Language and
  theme preferences, favourite tools and the last six tools opened (tool ids only, never what
  was entered) are kept in `localStorage` only; "Clear recent" on the home page removes the
  list. The offline cache holds only the site's own files. The only exceptions are the online tools
  listed above, and only when the user presses their button. No API key is used anywhere.
  Each says what is sent and to whom before use (see
  [docs/TOOLS.md](docs/TOOLS.md#online-network-tools-ip-lookup-ip-to-hostname-dns-lookup-domain-to-ip-latency-check)).
- File tools process files locally. The Image Resizer, Cropper, Compressor, Converter and
  Photo & Signature Resizer decode, resize, crop and re-encode images inside the browser tab;
  images are never uploaded, stored or logged (see
  [docs/TOOLS.md](docs/TOOLS.md#image-resizer) and the category audit in
  [docs/FILE_TOOLS_AUDIT.md](docs/FILE_TOOLS_AUDIT.md)).
- Browsers cannot open raw sockets, send ICMP pings or scan ports. Ping and Traceroute
  therefore ask Globalping to run them from its probes. The IP, IPv6 and email header
  calculators are pure calculation or parsing and send nothing. The online network tools are
  limited to what the browser safely allows, and the project will not include unauthorised
  scanning or other unsafe diagnostic features.
- Fonts come from the user’s system. Bangla text needs a Bengali-capable system font
  (present by default on current Windows, macOS, Android, iOS and most Linux desktops).

## Licence

MIT. See [LICENSE](LICENSE) and [docs/LICENSES.md](docs/LICENSES.md).

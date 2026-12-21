import { toBanglaDigits } from '../../calc/digits';
import type { Lang } from '../../registry';
import { chip, grad, heroCanvas, s, shadow, sparkle } from './svg';

/** Header illustrations for the General Utilities pages (decorative inline SVG). */

const num = (lang: Lang, text: string): string => (lang === 'bn' ? toBanglaDigits(text) : text);

// ---------------------------------------------------------------- Date Difference

const DD = {
  en: {
    lines: ['Count the', 'Days Between', 'Any Two Dates'],
    from: 'JAN',
    to: 'DEC',
    days: '364 days',
  },
  bn: {
    lines: ['গুনে দেখুন', 'দুই তারিখের', 'মাঝের দিন'],
    from: 'জানু',
    to: 'ডিসে',
    days: '৩৬৪ দিন',
  },
} as const;

function calendar(x: number, y: number, month: string, day: string, top: string): SVGElement {
  return s(
    'g',
    { filter: 'url(#gh-shadow)' },
    s('rect', { x, y, width: 112, height: 120, rx: 16, class: 'sc-paper', 'stroke-width': 1.5 }),
    s('path', {
      d: `M${x} ${y + 16} a16 16 0 0 1 16 -16 h80 a16 16 0 0 1 16 16 v22 h-112 z`,
      fill: `url(#${top})`,
    }),
    s(
      'text',
      {
        x: x + 56,
        y: y + 28,
        'text-anchor': 'middle',
        'font-size': 15,
        'font-weight': 800,
        fill: '#ffffff',
        'font-family': 'system-ui, sans-serif',
      },
      month,
    ),
    s(
      'text',
      {
        x: x + 56,
        y: y + 92,
        'text-anchor': 'middle',
        'font-size': 46,
        'font-weight': 800,
        class: 'sc-ink',
        'font-family': 'system-ui, sans-serif',
      },
      day,
    ),
    s('rect', { x: x + 30, y: y - 8, width: 8, height: 18, rx: 4, fill: '#64748b' }),
    s('rect', { x: x + 74, y: y - 8, width: 8, height: 18, rx: 4, fill: '#64748b' }),
  );
}

export function dateDifferenceHeroArt(lang: Lang): SVGElement {
  const t = DD[lang];
  return heroCanvas(
    'dd-hero-art',
    t.lines,
    [
      grad('gh-red', '#fb7185', '#e11d48'),
      grad('gh-blue', '#60a5fa', '#1d4ed8'),
      shadow('gh-shadow'),
    ],
    [
      calendar(282, 70, t.from, num(lang, '1'), 'gh-red'),
      calendar(496, 70, t.to, num(lang, '31'), 'gh-blue'),
      s('path', {
        d: 'M404 130 C 430 100, 466 100, 488 128',
        fill: 'none',
        stroke: '#f59e0b',
        'stroke-width': 5,
        'stroke-linecap': 'round',
        'stroke-dasharray': '2 10',
      }),
      s('path', {
        d: 'M480 118 l10 12 l-15 4',
        fill: 'none',
        stroke: '#f59e0b',
        'stroke-width': 5,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
      chip(392, 212, 118, t.days, '#16a34a'),
      sparkle(268, 52, 9, '#f59e0b'),
      sparkle(620, 52, 8, '#a855f7'),
      sparkle(420, 60, 6, '#3b82f6'),
    ],
  );
}

// ---------------------------------------------------------------- Loan EMI

const EMI = {
  en: {
    lines: ['Plan Your', 'Monthly', 'Installment'],
    card: 'EMI / month',
    interest: 'Interest',
    principal: 'Principal',
  },
  bn: {
    lines: ['পরিকল্পনা করুন', 'আপনার মাসিক', 'কিস্তির'],
    card: 'মাসিক কিস্তি',
    interest: 'সুদ',
    principal: 'আসল',
  },
} as const;

export function emiHeroArt(lang: Lang): SVGElement {
  const t = EMI[lang];
  const coin = (x: number, y: number): SVGElement =>
    s(
      'g',
      {},
      s('ellipse', { cx: x, cy: y + 6, rx: 26, ry: 9, fill: '#b45309' }),
      s('ellipse', { cx: x, cy: y, rx: 26, ry: 9, fill: '#fbbf24' }),
    );
  return heroCanvas(
    'emi-hero-art',
    t.lines,
    [
      grad('gh-roof', '#fb7185', '#be123c'),
      grad('gh-card', '#2563eb', '#0891b2', true),
      shadow('gh-shadow'),
    ],
    [
      // House
      s(
        'g',
        { filter: 'url(#gh-shadow)' },
        s('path', { d: 'M282 128 L340 78 L398 128 Z', fill: 'url(#gh-roof)' }),
        s('rect', {
          x: 294,
          y: 126,
          width: 92,
          height: 76,
          rx: 6,
          class: 'sc-paper',
          'stroke-width': 1.5,
        }),
        s('rect', { x: 330, y: 160, width: 22, height: 42, rx: 4, fill: '#3b82f6' }),
        s('rect', { x: 304, y: 140, width: 18, height: 16, rx: 3, fill: '#93c5fd' }),
        s('rect', { x: 360, y: 140, width: 18, height: 16, rx: 3, fill: '#93c5fd' }),
      ),
      // Coins
      coin(430, 210),
      coin(430, 196),
      coin(430, 182),
      coin(468, 210),
      coin(468, 196),
      s(
        'text',
        {
          x: 430,
          y: 186,
          'text-anchor': 'middle',
          'font-size': 12,
          'font-weight': 800,
          fill: '#92400e',
          'font-family': 'system-ui, sans-serif',
        },
        '৳',
      ),
      // EMI card
      s(
        'g',
        { filter: 'url(#gh-shadow)' },
        s('rect', { x: 452, y: 54, width: 168, height: 96, rx: 16, fill: 'url(#gh-card)' }),
        s(
          'text',
          {
            x: 470,
            y: 82,
            'font-size': 14,
            fill: '#dbeafe',
            'font-weight': 600,
            'font-family': 'system-ui, sans-serif',
          },
          t.card,
        ),
        s(
          'text',
          {
            x: 470,
            y: 118,
            'font-size': 28,
            fill: '#ffffff',
            'font-weight': 800,
            'font-family': 'system-ui, sans-serif',
          },
          num(lang, '৳ 8,885'),
        ),
        s('rect', { x: 470, y: 130, width: 132, height: 8, rx: 4, fill: '#1e3a8a', opacity: 0.45 }),
        s('rect', { x: 470, y: 130, width: 92, height: 8, rx: 4, fill: '#fbbf24' }),
      ),
      // Principal / interest legend
      s('circle', { cx: 512, cy: 176, r: 6, fill: '#fbbf24' }),
      s(
        'text',
        {
          x: 524,
          y: 181,
          'font-size': 13,
          class: 'sc-ink',
          'font-family': 'system-ui, sans-serif',
        },
        t.principal,
      ),
      s('circle', { cx: 512, cy: 200, r: 6, fill: '#1e3a8a' }),
      s(
        'text',
        {
          x: 524,
          y: 205,
          'font-size': 13,
          class: 'sc-ink',
          'font-family': 'system-ui, sans-serif',
        },
        t.interest,
      ),
      sparkle(430, 70, 8, '#f59e0b'),
      sparkle(626, 176, 7, '#a855f7'),
    ],
  );
}

// ---------------------------------------------------------------- Bandwidth

const BW = {
  en: {
    lines: ['How Long Will', 'Your Download', 'Take?'],
    file: 'movie.mp4 · 2 GB',
    time: '2 min 40 s',
  },
  bn: {
    lines: ['ডাউনলোড হতে', 'কত সময়', 'লাগবে?'],
    file: 'movie.mp4 · ২ GB',
    time: '২ মিনিট ৪০ সে.',
  },
} as const;

export function bandwidthHeroArt(lang: Lang): SVGElement {
  const t = BW[lang];
  return heroCanvas(
    'bw-hero-art',
    t.lines,
    [
      grad('gh-router', '#60a5fa', '#1d4ed8'),
      grad('gh-bar', '#22c55e', '#0891b2', true),
      shadow('gh-shadow'),
    ],
    [
      // Router with signal
      s(
        'g',
        { filter: 'url(#gh-shadow)' },
        s('rect', { x: 286, y: 150, width: 128, height: 46, rx: 12, fill: 'url(#gh-router)' }),
        s('rect', { x: 306, y: 120, width: 8, height: 32, rx: 4, fill: '#1d4ed8' }),
        s('rect', { x: 386, y: 120, width: 8, height: 32, rx: 4, fill: '#1d4ed8' }),
        s('circle', { cx: 310, cy: 173, r: 5, fill: '#4ade80' }),
        s('circle', { cx: 330, cy: 173, r: 5, fill: '#4ade80' }),
        s('circle', { cx: 350, cy: 173, r: 5, fill: '#fbbf24' }),
      ),
      ...[28, 46, 64].map((r) =>
        s('path', {
          d: `M${350 - r} ${112} a${r} ${r} 0 0 1 ${2 * r} 0`,
          fill: 'none',
          stroke: '#0891b2',
          'stroke-width': 6,
          'stroke-linecap': 'round',
          opacity: 1 - r / 110,
        }),
      ),
      // Download card
      s(
        'g',
        { filter: 'url(#gh-shadow)' },
        s('rect', {
          x: 444,
          y: 66,
          width: 180,
          height: 120,
          rx: 16,
          class: 'sc-paper',
          'stroke-width': 1.5,
        }),
        s('circle', { cx: 472, cy: 96, r: 16, fill: '#dbeafe' }),
        s('path', {
          d: 'M472 88 v14 M465 96 l7 7 7 -7',
          fill: 'none',
          stroke: '#1d4ed8',
          'stroke-width': 3,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }),
        s(
          'text',
          {
            x: 496,
            y: 101,
            'font-size': 13,
            'font-weight': 700,
            class: 'sc-ink',
            'font-family': 'system-ui, sans-serif',
          },
          t.file,
        ),
        s('rect', { x: 460, y: 124, width: 148, height: 12, rx: 6, fill: '#e2e8f0' }),
        s('rect', { x: 460, y: 124, width: 104, height: 12, rx: 6, fill: 'url(#gh-bar)' }),
        s(
          'text',
          {
            x: 460,
            y: 164,
            'font-size': 18,
            'font-weight': 800,
            fill: '#16a34a',
            'font-family': 'system-ui, sans-serif',
          },
          t.time,
        ),
      ),
      chip(470, 204, 110, '100 Mbps', '#2563eb'),
      sparkle(430, 52, 8, '#f59e0b'),
      sparkle(276, 100, 7, '#a855f7'),
    ],
  );
}

// ---------------------------------------------------------------- Unit Converter

const UC = {
  en: { lines: ['Convert', 'Any Unit', 'in a Snap'] },
  bn: { lines: ['যেকোনো একক', 'রূপান্তর করুন', 'নিমেষেই'] },
} as const;

export function unitHeroArt(lang: Lang): SVGElement {
  const t = UC[lang];
  const ticks: SVGElement[] = [];
  for (let i = 0; i <= 12; i++)
    ticks.push(
      s('rect', { x: 296 + i * 14, y: 196, width: 2, height: i % 2 ? 10 : 18, fill: '#92400e' }),
    );
  return heroCanvas(
    'unit-hero-art',
    t.lines,
    [
      grad('gh-ruler', '#fde68a', '#f59e0b'),
      grad('gh-weight', '#a78bfa', '#6d28d9'),
      grad('gh-temp', '#fb7185', '#e11d48'),
      shadow('gh-shadow'),
    ],
    [
      // Ruler
      s(
        'g',
        { filter: 'url(#gh-shadow)' },
        s('rect', { x: 286, y: 190, width: 190, height: 40, rx: 8, fill: 'url(#gh-ruler)' }),
        ...ticks,
      ),
      // Weight
      s(
        'g',
        { filter: 'url(#gh-shadow)' },
        s('path', { d: 'M318 172 L332 108 H392 L406 172 Z', fill: 'url(#gh-weight)' }),
        s('circle', {
          cx: 362,
          cy: 100,
          r: 12,
          fill: 'none',
          stroke: '#6d28d9',
          'stroke-width': 6,
        }),
        s(
          'text',
          {
            x: 362,
            y: 150,
            'text-anchor': 'middle',
            'font-size': 24,
            'font-weight': 800,
            fill: '#ffffff',
            'font-family': 'system-ui, sans-serif',
          },
          'kg',
        ),
      ),
      // Thermometer
      s(
        'g',
        { filter: 'url(#gh-shadow)' },
        s('rect', {
          x: 438,
          y: 62,
          width: 24,
          height: 104,
          rx: 12,
          class: 'sc-paper',
          'stroke-width': 2,
        }),
        s('rect', { x: 445, y: 96, width: 10, height: 74, rx: 5, fill: 'url(#gh-temp)' }),
        s('circle', { cx: 450, cy: 172, r: 18, fill: 'url(#gh-temp)' }),
      ),
      chip(488, 70, 126, 'm ⇄ ft', '#2563eb'),
      chip(488, 112, 126, 'kg ⇄ lb', '#8b5cf6'),
      chip(488, 154, 126, '°C ⇄ °F', '#e11d48'),
      chip(488, 196, 126, 'MB ⇄ GB', '#0891b2'),
      sparkle(424, 44, 8, '#f59e0b'),
      sparkle(286, 140, 7, '#22c55e'),
    ],
  );
}

// ---------------------------------------------------------------- Land Measurement

const LAND = {
  en: {
    lines: ['Measure', 'Your Land', 'the Easy Way'],
    a: '1 bigha = 20 katha',
    b: '1 acre = 100 decimal',
    plot: '33 decimal',
  },
  bn: {
    lines: ['সহজেই মাপুন', 'আপনার', 'জমির হিসাব'],
    a: '১ বিঘা = ২০ কাঠা',
    b: '১ একর = ১০০ শতাংশ',
    plot: '৩৩ শতাংশ',
  },
} as const;

export function landHeroArt(lang: Lang): SVGElement {
  const t = LAND[lang];
  const rows: SVGElement[] = [];
  for (let i = 0; i < 4; i++)
    rows.push(
      s('path', {
        d: `M${300 + i * 8} ${196 - i * 22} C 360 ${186 - i * 22}, 410 ${200 - i * 22}, ${468 - i * 6} ${190 - i * 22}`,
        fill: 'none',
        stroke: '#15803d',
        'stroke-width': 3,
        opacity: 0.55,
        'stroke-linecap': 'round',
      }),
    );
  return heroCanvas(
    'land-hero-art',
    t.lines,
    [
      grad('gh-field', '#bbf7d0', '#4ade80'),
      grad('gh-pin', '#fb7185', '#e11d48'),
      shadow('gh-shadow'),
    ],
    [
      // Plot in perspective with a dashed boundary
      s(
        'g',
        { filter: 'url(#gh-shadow)' },
        s('path', { d: 'M280 214 L324 112 L470 104 L486 206 Z', fill: 'url(#gh-field)' }),
        ...rows,
        s('path', {
          d: 'M280 214 L324 112 L470 104 L486 206 Z',
          fill: 'none',
          stroke: '#b45309',
          'stroke-width': 3,
          'stroke-dasharray': '10 7',
          'stroke-linejoin': 'round',
        }),
      ),
      // Corner pegs
      ...[
        [280, 214],
        [324, 112],
        [470, 104],
        [486, 206],
      ].map(([x, y]) => s('circle', { cx: x!, cy: y!, r: 6, fill: '#b45309' })),
      // Pin with the area
      s('path', {
        d: 'M392 64 c-16 0 -26 12 -26 26 c0 20 26 44 26 44 s26 -24 26 -44 c0 -14 -10 -26 -26 -26 z',
        fill: 'url(#gh-pin)',
      }),
      s('circle', { cx: 392, cy: 90, r: 9, fill: '#ffffff' }),
      chip(334, 226, 116, t.plot, '#15803d'),
      chip(486, 64, 140, t.a, '#2563eb'),
      chip(486, 108, 140, t.b, '#8b5cf6'),
      sparkle(620, 168, 8, '#f59e0b'),
      sparkle(276, 90, 7, '#22c55e'),
    ],
  );
}

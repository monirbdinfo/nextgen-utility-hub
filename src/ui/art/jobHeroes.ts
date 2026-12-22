import type { Lang } from '../../registry';
import { chip, grad, heroCanvas, s, shadow, sparkle } from './svg';

/** Header illustrations for the Job Application Toolkit pages (decorative inline SVG). */

const lines = (x: number, y: number, widths: number[], color = '#cbd5e1'): SVGElement[] =>
  widths.map((w, i) => s('rect', { x, y: y + i * 14, width: w, height: 6, rx: 3, fill: color }));

const DEFS = (): SVGElement[] => [
  grad('jh-green', '#22c55e', '#15803d', true),
  grad('jh-blue', '#60a5fa', '#2563eb'),
  shadow('jh-shadow'),
];

// ---------------------------------------------------------------- CV

const CV = {
  en: {
    lines: ['Build a Clean', 'CV in Minutes', '& Print It'],
    chips: ['Classic', 'Modern', 'Graduate'],
  },
  bn: { lines: ['মিনিটেই তৈরি', 'করুন পরিপাটি', 'সিভি'], chips: ['ক্লাসিক', 'আধুনিক', 'নতুনদের'] },
} as const;

export function cvHeroArt(lang: Lang): SVGElement {
  const t = CV[lang];
  return heroCanvas('cv-hero-art', t.lines, DEFS(), [
    s(
      'g',
      { filter: 'url(#jh-shadow)' },
      s('rect', {
        x: 296,
        y: 40,
        width: 172,
        height: 214,
        rx: 12,
        class: 'sc-paper',
        'stroke-width': 1.5,
      }),
      s('rect', { x: 296, y: 40, width: 172, height: 56, rx: 12, fill: 'url(#jh-green)' }),
      s('rect', { x: 296, y: 80, width: 172, height: 16, fill: 'url(#jh-green)' }),
      s('circle', { cx: 330, cy: 70, r: 20, fill: '#dcfce7' }),
      s('circle', { cx: 330, cy: 64, r: 7, fill: '#15803d' }),
      s('path', { d: 'M318 82 a12 10 0 0 1 24 0', fill: '#15803d' }),
      ...lines(360, 58, [80, 56], '#dcfce7'),
      ...lines(312, 112, [60], '#16a34a'),
      ...lines(312, 128, [138, 120, 128]),
      ...lines(312, 178, [60], '#16a34a'),
      ...lines(312, 194, [132, 110, 92]),
    ),
    ...t.chips.map((c, i) => chip(488, 70 + i * 44, 118, c, ['#15803d', '#2563eb', '#8b5cf6'][i]!)),
    sparkle(476, 40, 8, '#f59e0b'),
    sparkle(284, 238, 7, '#22c55e'),
  ]);
}

// ---------------------------------------------------------------- Cover letter

const LETTER = {
  en: { lines: ['Write a Cover', 'Letter That', 'Gets Read'], dear: 'Dear Hiring Manager,' },
  bn: { lines: ['পড়ার মতো', 'কভার লেটার', 'লিখুন'], dear: 'প্রিয় নিয়োগকর্তা,' },
} as const;

export function coverLetterHeroArt(lang: Lang): SVGElement {
  const t = LETTER[lang];
  return heroCanvas('letter-hero-art', t.lines, DEFS(), [
    // Envelope
    s(
      'g',
      { filter: 'url(#jh-shadow)' },
      s('rect', { x: 470, y: 120, width: 150, height: 100, rx: 10, fill: 'url(#jh-blue)' }),
      s('path', {
        d: 'M470 128 L545 178 L620 128',
        fill: 'none',
        stroke: '#dbeafe',
        'stroke-width': 4,
        'stroke-linejoin': 'round',
      }),
    ),
    // Letter
    s(
      'g',
      { filter: 'url(#jh-shadow)', transform: 'rotate(-4 380 150)' },
      s('rect', {
        x: 300,
        y: 50,
        width: 170,
        height: 200,
        rx: 10,
        class: 'sc-paper',
        'stroke-width': 1.5,
      }),
      s(
        'text',
        {
          x: 316,
          y: 82,
          'font-size': 13,
          'font-weight': 700,
          class: 'sc-ink',
          'font-family': 'system-ui, sans-serif',
        },
        t.dear,
      ),
      ...lines(316, 98, [138, 128, 134, 96]),
      ...lines(316, 162, [138, 120]),
      s('path', {
        d: 'M318 222 c 12 -14, 22 6, 34 -4 s 18 4, 30 -6',
        fill: 'none',
        stroke: '#15803d',
        'stroke-width': 2.5,
        'stroke-linecap': 'round',
      }),
    ),
    // Pen
    s('path', {
      d: 'M486 92 L540 38',
      stroke: '#1e293b',
      'stroke-width': 8,
      'stroke-linecap': 'round',
    }),
    s('path', {
      d: 'M486 92 L478 102',
      stroke: '#f59e0b',
      'stroke-width': 5,
      'stroke-linecap': 'round',
    }),
    sparkle(560, 70, 8, '#22c55e'),
    sparkle(628, 236, 7, '#a855f7'),
  ]);
}

// ---------------------------------------------------------------- Checklist

const CHECK = {
  en: { lines: ['Ready to', 'Apply? Tick', 'Every Step'], done: '8 of 11 done' },
  bn: { lines: ['আবেদনের', 'প্রস্তুতি? প্রতিটি', 'ধাপে টিক দিন'], done: '১১টির মধ্যে ৮টি' },
} as const;

export function checklistHeroArt(lang: Lang): SVGElement {
  const t = CHECK[lang];
  const row = (y: number, done: boolean, w: number): SVGElement[] => [
    s('rect', {
      x: 330,
      y,
      width: 20,
      height: 20,
      rx: 5,
      fill: done ? '#16a34a' : '#ffffff',
      stroke: done ? '#16a34a' : '#94a3b8',
      'stroke-width': 2,
    }),
    ...(done
      ? [
          s('path', {
            d: `M335 ${y + 10} l4 4 l7 -8`,
            fill: 'none',
            stroke: '#ffffff',
            'stroke-width': 3,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
          }),
        ]
      : []),
    s('rect', {
      x: 360,
      y: y + 7,
      width: w,
      height: 7,
      rx: 3.5,
      fill: done ? '#94a3b8' : '#cbd5e1',
    }),
  ];
  return heroCanvas('check-hero-art', t.lines, DEFS(), [
    s(
      'g',
      { filter: 'url(#jh-shadow)' },
      s('rect', { x: 310, y: 50, width: 170, height: 206, rx: 14, fill: '#a16207' }),
      s('rect', {
        x: 320,
        y: 64,
        width: 150,
        height: 184,
        rx: 8,
        class: 'sc-paper',
        'stroke-width': 1,
      }),
      s('rect', { x: 362, y: 40, width: 66, height: 26, rx: 8, fill: '#64748b' }),
      ...row(84, true, 92),
      ...row(118, true, 80),
      ...row(152, true, 98),
      ...row(186, false, 76),
      ...row(220, false, 88),
    ),
    // Progress ring
    s('circle', { cx: 560, cy: 120, r: 46, fill: 'none', stroke: '#dcfce7', 'stroke-width': 12 }),
    s('circle', {
      cx: 560,
      cy: 120,
      r: 46,
      fill: 'none',
      stroke: '#16a34a',
      'stroke-width': 12,
      'stroke-linecap': 'round',
      'stroke-dasharray': `${2 * Math.PI * 46 * 0.73} ${2 * Math.PI * 46}`,
      transform: 'rotate(-90 560 120)',
    }),
    s(
      'text',
      {
        x: 560,
        y: 128,
        'text-anchor': 'middle',
        'font-size': 22,
        'font-weight': 800,
        fill: '#15803d',
        'font-family': 'system-ui, sans-serif',
      },
      lang === 'bn' ? '৭৩%' : '73%',
    ),
    chip(500, 190, 120, t.done, '#15803d'),
    sparkle(620, 60, 8, '#f59e0b'),
  ]);
}

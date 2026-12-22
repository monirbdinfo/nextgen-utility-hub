import { toBanglaDigits } from '../../calc/digits';
import type { Lang } from '../../registry';
import { chip, grad, heroCanvas, s, shadow, sparkle } from './svg';

/** Header illustrations for the Privacy-First File Tools pages (decorative inline SVG). */

const SANS = 'system-ui, sans-serif';
const num = (lang: Lang, t: string): string => (lang === 'bn' ? toBanglaDigits(t) : t);

/** A small landscape picture: sky, sun, two hills. */
function picture(x: number, y: number, w: number, hgt: number): SVGElement {
  return s(
    'g',
    { filter: 'url(#fh-shadow)' },
    s('rect', { x, y, width: w, height: hgt, rx: 12, fill: 'url(#fh-sky)' }),
    s('circle', {
      cx: x + w * 0.74,
      cy: y + hgt * 0.3,
      r: Math.min(w, hgt) * 0.12,
      fill: '#fde68a',
    }),
    s('path', {
      d: `M${x} ${y + hgt * 0.78} L${x + w * 0.32} ${y + hgt * 0.42} L${x + w * 0.56} ${y + hgt * 0.7} L${x + w * 0.72} ${y + hgt * 0.52} L${x + w} ${y + hgt * 0.8} V${y + hgt - 12} a12 12 0 0 1 -12 12 H${x + 12} a12 12 0 0 1 -12 -12 Z`,
      fill: '#16a34a',
    }),
  );
}

/** A PDF document with a folded corner and a red label band. */
function pdfDoc(x: number, y: number, w: number, hgt: number, label = 'PDF'): SVGElement {
  const f = Math.min(w, hgt) * 0.22;
  const lines: SVGElement[] = [];
  for (let i = 0; i < 3; i++)
    lines.push(
      s('rect', {
        x: x + 14,
        y: y + hgt * 0.56 + i * 12,
        width: w - 28 - (i === 2 ? 20 : 0),
        height: 5,
        rx: 2.5,
        fill: '#cbd5e1',
      }),
    );
  return s(
    'g',
    { filter: 'url(#fh-shadow)' },
    s('path', {
      d: `M${x} ${y + 10} a10 10 0 0 1 10 -10 H${x + w - f} L${x + w} ${y + f} V${y + hgt - 10} a10 10 0 0 1 -10 10 H${x + 10} a10 10 0 0 1 -10 -10 Z`,
      class: 'sc-paper',
      'stroke-width': 1.5,
    }),
    s('path', { d: `M${x + w - f} ${y} V${y + f} H${x + w}`, fill: '#e2e8f0', stroke: '#cbd5e1' }),
    s('rect', {
      x: x + 12,
      y: y + hgt * 0.24,
      width: w * 0.55,
      height: 22,
      rx: 6,
      fill: '#dc2626',
    }),
    s(
      'text',
      {
        x: x + 12 + (w * 0.55) / 2,
        y: y + hgt * 0.24 + 16,
        'text-anchor': 'middle',
        'font-size': 13,
        'font-weight': 800,
        fill: '#ffffff',
        'font-family': SANS,
      },
      label,
    ),
    ...lines,
  );
}

function arrow(x1: number, y1: number, x2: number, y2: number, color: string): SVGElement {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d: number): number => x2 - 10 * Math.cos(a + d);
  const hy = (d: number): number => y2 - 10 * Math.sin(a + d);
  return s(
    'g',
    {
      fill: 'none',
      stroke: color,
      'stroke-width': 4,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    s('path', { d: `M${x1} ${y1} L${x2} ${y2}` }),
    s('path', { d: `M${hx(0.5)} ${hy(0.5)} L${x2} ${y2} L${hx(-0.5)} ${hy(-0.5)}` }),
  );
}

const DEFS = (): SVGElement[] => [
  grad('fh-sky', '#bae6fd', '#7dd3fc'),
  grad('fh-orange', '#fb923c', '#ea580c', true),
  shadow('fh-shadow'),
];

// ---------------------------------------------------------------- Image Converter

const CONV = {
  en: { lines: ['Change the', 'Image Format', 'in Seconds'] },
  bn: { lines: ['ছবির ফরম্যাট', 'বদলান', 'মুহূর্তেই'] },
} as const;

function badge(x: number, y: number, label: string, color: string): SVGElement {
  return s(
    'g',
    { filter: 'url(#fh-shadow)' },
    s('rect', { x, y, width: 86, height: 104, rx: 14, class: 'sc-paper', 'stroke-width': 1.5 }),
    s('rect', { x: x + 12, y: y + 14, width: 62, height: 44, rx: 8, fill: 'url(#fh-sky)' }),
    s('path', {
      d: `M${x + 12} ${y + 50} l18 -16 l14 12 l10 -8 l20 14 v6 h-62 z`,
      fill: '#16a34a',
    }),
    s('rect', { x: x + 12, y: y + 70, width: 62, height: 22, rx: 6, fill: color }),
    s(
      'text',
      {
        x: x + 43,
        y: y + 86,
        'text-anchor': 'middle',
        'font-size': 13,
        'font-weight': 800,
        fill: '#ffffff',
        'font-family': SANS,
      },
      label,
    ),
  );
}

export function imageConverterHeroArt(lang: Lang): SVGElement {
  return heroCanvas('conv-hero-art', CONV[lang].lines, DEFS(), [
    badge(272, 86, 'JPG', '#ea580c'),
    arrow(366, 138, 392, 138, '#f97316'),
    badge(400, 60, 'PNG', '#2563eb'),
    arrow(494, 112, 520, 112, '#f97316'),
    badge(528, 86, 'WEBP', '#16a34a'),
    chip(418, 196, 120, num(lang, '1200 × 800'), '#ea580c'),
    sparkle(620, 66, 8, '#f59e0b'),
    sparkle(286, 66, 7, '#a855f7'),
  ]);
}

// ---------------------------------------------------------------- Image Resizer

const RESIZE = {
  en: { lines: ['Resize to the', 'Exact Pixels', 'You Need'] },
  bn: { lines: ['প্রয়োজনমতো', 'নির্দিষ্ট পিক্সেলে', 'রিসাইজ করুন'] },
} as const;

export function imageResizerHeroArt(lang: Lang): SVGElement {
  const handles = [
    [300, 70],
    [520, 70],
    [300, 222],
    [520, 222],
  ].map(([x, y]) =>
    s('rect', {
      x: x! - 7,
      y: y! - 7,
      width: 14,
      height: 14,
      rx: 3,
      fill: '#ffffff',
      stroke: '#ea580c',
      'stroke-width': 3,
    }),
  );
  return heroCanvas('resize-hero-art', RESIZE[lang].lines, DEFS(), [
    picture(300, 70, 220, 152),
    s('rect', {
      x: 300,
      y: 70,
      width: 220,
      height: 152,
      fill: 'none',
      stroke: '#ea580c',
      'stroke-width': 2.5,
      'stroke-dasharray': '8 6',
    }),
    ...handles,
    arrow(540, 236, 572, 256, '#ea580c'),
    chip(532, 92, 98, num(lang, '1920 × 1080'), '#64748b'),
    chip(532, 140, 98, num(lang, '800 × 450'), '#ea580c'),
    sparkle(286, 52, 8, '#f59e0b'),
  ]);
}

// ---------------------------------------------------------------- Image Cropper

const CROP = {
  en: { lines: ['Crop Just', 'the Part', 'You Want'] },
  bn: { lines: ['যে অংশ চান', 'ঠিক সেটুকু', 'ক্রপ করুন'] },
} as const;

export function imageCropperHeroArt(lang: Lang): SVGElement {
  const L = (x: number, y: number, dx: number, dy: number): SVGElement =>
    s('path', {
      d: `M${x} ${y + dy} V${y} H${x + dx}`,
      fill: 'none',
      stroke: '#ffffff',
      'stroke-width': 5,
      'stroke-linecap': 'round',
    });
  return heroCanvas('crop-hero-art', CROP[lang].lines, DEFS(), [
    picture(280, 56, 260, 176),
    // Darken outside the crop.
    s('path', {
      d: 'M280 56 h260 v176 h-260 Z M350 96 v100 h130 v-100 Z',
      fill: '#0f172a',
      opacity: 0.35,
      'fill-rule': 'evenodd',
    }),
    s('rect', {
      x: 350,
      y: 96,
      width: 130,
      height: 100,
      fill: 'none',
      stroke: '#ffffff',
      'stroke-width': 2,
    }),
    L(350, 96, 22, 22),
    L(480, 96, -22, 22),
    L(350, 196, 22, -22),
    L(480, 196, -22, -22),
    chip(548, 82, 76, '1:1', '#ea580c'),
    chip(548, 124, 76, '4:3', '#2563eb'),
    chip(548, 166, 76, '16:9', '#16a34a'),
    sparkle(626, 228, 8, '#f59e0b'),
  ]);
}

// ---------------------------------------------------------------- PDF tools

const CREATE = {
  en: { lines: ['Turn Images', 'and Text', 'into a PDF'] },
  bn: { lines: ['ছবি ও লেখা', 'থেকে তৈরি', 'করুন PDF'] },
} as const;

export function pdfCreateHeroArt(lang: Lang): SVGElement {
  return heroCanvas('pdfc-hero-art', CREATE[lang].lines, DEFS(), [
    picture(276, 62, 110, 78),
    s(
      'g',
      { filter: 'url(#fh-shadow)' },
      s('rect', {
        x: 290,
        y: 152,
        width: 104,
        height: 74,
        rx: 10,
        class: 'sc-paper',
        'stroke-width': 1.5,
      }),
      ...[0, 1, 2, 3].map((i) =>
        s('rect', {
          x: 304,
          y: 168 + i * 13,
          width: i === 3 ? 44 : 76,
          height: 5,
          rx: 2.5,
          fill: '#94a3b8',
        }),
      ),
    ),
    arrow(410, 144, 458, 144, '#ea580c'),
    pdfDoc(474, 62, 138, 172),
    sparkle(628, 56, 8, '#f59e0b'),
    sparkle(446, 104, 6, '#a855f7'),
  ]);
}

const MERGE = {
  en: { lines: ['Merge PDFs', 'or Pull Out', 'the Pages'] },
  bn: { lines: ['PDF জোড়া দিন', 'বা দরকারি', 'পেজ বের করুন'] },
} as const;

export function pdfMergeHeroArt(lang: Lang): SVGElement {
  return heroCanvas('pdfm-hero-art', MERGE[lang].lines, DEFS(), [
    pdfDoc(274, 50, 96, 118, 'A'),
    pdfDoc(304, 118, 96, 118, 'B'),
    arrow(414, 146, 462, 146, '#ea580c'),
    pdfDoc(476, 72, 116, 150, 'A + B'),
    sparkle(616, 64, 8, '#f59e0b'),
    sparkle(436, 98, 6, '#22c55e'),
  ]);
}

const PAGES = {
  en: { lines: ['Reorder, Rotate', 'and Remove', 'PDF Pages'] },
  bn: { lines: ['PDF পেজ সাজান,', 'ঘোরান ও', 'মুছে ফেলুন'] },
} as const;

export function pdfPagesHeroArt(lang: Lang): SVGElement {
  const page = (x: number, y: number, n: string, rot: number, color: string): SVGElement =>
    s(
      'g',
      { filter: 'url(#fh-shadow)', transform: `rotate(${rot} ${x + 45} ${y + 58})` },
      s('rect', { x, y, width: 90, height: 116, rx: 10, class: 'sc-paper', 'stroke-width': 1.5 }),
      s('circle', { cx: x + 45, cy: y + 50, r: 22, fill: color }),
      s(
        'text',
        {
          x: x + 45,
          y: y + 58,
          'text-anchor': 'middle',
          'font-size': 22,
          'font-weight': 800,
          fill: '#ffffff',
          'font-family': SANS,
        },
        n,
      ),
      s('rect', { x: x + 16, y: y + 86, width: 58, height: 5, rx: 2.5, fill: '#cbd5e1' }),
    );
  return heroCanvas('pdfp-hero-art', PAGES[lang].lines, DEFS(), [
    page(286, 84, num(lang, '3'), -8, '#ea580c'),
    page(394, 70, num(lang, '1'), 0, '#2563eb'),
    page(502, 84, num(lang, '2'), 8, '#16a34a'),
    s('path', {
      d: 'M560 52 a34 34 0 1 1 -40 -6',
      fill: 'none',
      stroke: '#8b5cf6',
      'stroke-width': 4,
      'stroke-linecap': 'round',
    }),
    s('path', {
      d: 'M512 38 l10 10 l-14 4',
      fill: 'none',
      stroke: '#8b5cf6',
      'stroke-width': 4,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }),
    chip(372, 214, 132, num(lang, '3, 1, 2'), '#ea580c'),
    sparkle(286, 56, 7, '#f59e0b'),
  ]);
}

const REDUCE = {
  en: { lines: ['Make Your PDF', 'Leaner', 'and Lighter'] },
  bn: { lines: ['আপনার PDF', 'হালকা ও', 'ছোট করুন'] },
} as const;

export function pdfReduceHeroArt(lang: Lang): SVGElement {
  return heroCanvas('pdfr-hero-art', REDUCE[lang].lines, DEFS(), [
    pdfDoc(276, 54, 134, 170),
    chip(282, 232, 122, num(lang, '4.8 MB'), '#64748b'),
    arrow(426, 138, 476, 138, '#ea580c'),
    pdfDoc(494, 92, 96, 122),
    chip(486, 222, 112, num(lang, '3.1 MB'), '#16a34a'),
    s(
      'g',
      {},
      s('circle', { cx: 598, cy: 84, r: 26, fill: 'url(#fh-orange)' }),
      s(
        'text',
        {
          x: 598,
          y: 90,
          'text-anchor': 'middle',
          'font-size': 15,
          'font-weight': 800,
          fill: '#ffffff',
          'font-family': SANS,
        },
        num(lang, '−35%'),
      ),
    ),
    sparkle(450, 94, 7, '#f59e0b'),
  ]);
}

import { bijoyToUnicode } from '../../calc/bijoy';
import { formatDateText } from '../../calc/dateText';
import { toBanglaDigits } from '../../calc/digits';
import { takaToWords } from '../../calc/numberWords';
import type { Lang } from '../../registry';
import { chip, grad, heroCanvas, s, shadow, sparkle } from './svg';

/**
 * Header illustrations for the Bangla Number & Text pages (decorative inline SVG). Words,
 * dates and the Bijoy sample come from the real converters, so a picture never shows a wrong
 * spelling.
 */

const SANS = 'system-ui, sans-serif';
const BN_FONT =
  "'Noto Sans Bengali', 'Hind Siliguri', 'Nirmala UI', 'Vrinda', system-ui, sans-serif";

function card(x: number, y: number, w: number, hgt: number, fill?: string): SVGElement {
  return s('rect', {
    x,
    y,
    width: w,
    height: hgt,
    rx: 16,
    ...(fill ? { fill } : { class: 'sc-paper', 'stroke-width': 1.5 }),
  });
}

function text(
  x: number,
  y: number,
  value: string,
  size: number,
  extra: Record<string, string | number> = {},
): SVGElement {
  return s('text', { x, y, 'font-size': size, 'font-family': SANS, ...extra }, value);
}

/** Two arrows pointing in opposite directions, between two cards. */
function swapArrows(cx: number, cy: number, color: string): SVGElement {
  return s(
    'g',
    {
      fill: 'none',
      stroke: color,
      'stroke-width': 4,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    s('path', { d: `M${cx - 18} ${cy - 8} h34 l-8 -8` }),
    s('path', { d: `M${cx + 18} ${cy + 8} h-34 l8 8` }),
  );
}

// ---------------------------------------------------------------- Digits

const DIGITS = {
  en: { lines: ['Bangla ⇄ English', 'Digits in', 'One Click'] },
  bn: { lines: ['বাংলা ⇄ ইংরেজি', 'অঙ্ক বদলান', 'এক ক্লিকে'] },
} as const;

export function digitHeroArt(lang: Lang): SVGElement {
  return heroCanvas(
    'digit-hero-art',
    DIGITS[lang].lines,
    [grad('bh-purple', '#8b5cf6', '#6d28d9', true), shadow('bh-shadow')],
    [
      s(
        'g',
        { filter: 'url(#bh-shadow)' },
        card(282, 70, 148, 112, 'url(#bh-purple)'),
        text(356, 140, toBanglaDigits('2026'), 44, {
          'text-anchor': 'middle',
          fill: '#ffffff',
          'font-weight': 800,
          'font-family': BN_FONT,
        }),
        card(478, 70, 148, 112),
        text(552, 140, '2026', 44, {
          'text-anchor': 'middle',
          class: 'sc-ink',
          'font-weight': 800,
        }),
      ),
      swapArrows(454, 126, '#8b5cf6'),
      chip(300, 204, 112, toBanglaDigits('০১২৩৪৫৬৭৮৯').slice(0, 5), '#7c3aed'),
      chip(496, 204, 112, '01234', '#2563eb'),
      sparkle(452, 62, 8, '#f59e0b'),
      sparkle(628, 210, 7, '#a855f7'),
    ],
  );
}

// ---------------------------------------------------------------- Taka in Words

const TAKA = {
  en: { lines: ['Write Taka', 'in Words for', 'Your Cheque'], pay: 'PAY', bank: 'CHEQUE' },
  bn: { lines: ['চেকের জন্য', 'টাকার অঙ্ক', 'কথায় লিখুন'], pay: 'PAY', bank: 'CHEQUE' },
} as const;

export function takaHeroArt(lang: Lang): SVGElement {
  const t = TAKA[lang];
  const words = takaToWords('125000', 'bn');
  const line = words.ok ? words.value.words : '';
  return heroCanvas(
    'taka-hero-art',
    t.lines,
    [
      grad('bh-note', '#4ade80', '#15803d', true),
      grad('bh-cheque', '#ede9fe', '#ddd6fe'),
      shadow('bh-shadow'),
    ],
    [
      // Banknote behind the cheque
      s(
        'g',
        { filter: 'url(#bh-shadow)', transform: 'rotate(-8 330 120)' },
        card(268, 72, 150, 74, 'url(#bh-note)'),
        s('circle', { cx: 343, cy: 109, r: 22, fill: '#bbf7d0', opacity: 0.85 }),
        text(343, 117, '৳', 24, { 'text-anchor': 'middle', fill: '#15803d', 'font-weight': 800 }),
      ),
      // Cheque
      s(
        'g',
        { filter: 'url(#bh-shadow)' },
        card(330, 96, 296, 138, 'url(#bh-cheque)'),
        s('rect', {
          x: 330,
          y: 96,
          width: 296,
          height: 138,
          rx: 16,
          fill: 'none',
          stroke: '#8b5cf6',
          'stroke-width': 1.5,
        }),
        text(348, 122, t.bank, 12, { fill: '#6d28d9', 'font-weight': 800, 'letter-spacing': 2 }),
        s('rect', {
          x: 502,
          y: 108,
          width: 108,
          height: 30,
          rx: 8,
          fill: '#ffffff',
          stroke: '#8b5cf6',
        }),
        text(556, 129, '৳ 1,25,000', 15, {
          'text-anchor': 'middle',
          fill: '#1e1b4b',
          'font-weight': 800,
        }),
        text(348, 164, t.pay, 11, { fill: '#6d28d9', 'font-weight': 700 }),
        text(380, 166, line, 15, { fill: '#1e1b4b', 'font-weight': 700, 'font-family': BN_FONT }),
        s('path', { d: 'M348 176 H610', stroke: '#a78bfa', 'stroke-width': 1.5 }),
        s('path', {
          d: 'M520 212 c 14 -18, 26 8, 40 -6 s 22 4, 40 -8',
          fill: 'none',
          stroke: '#1e1b4b',
          'stroke-width': 2,
          'stroke-linecap': 'round',
        }),
      ),
      sparkle(624, 82, 8, '#f59e0b'),
      sparkle(300, 196, 7, '#a855f7'),
    ],
  );
}

// ---------------------------------------------------------------- Date Formatter

const DATE = {
  en: { lines: ['One Date,', 'Every Format', 'You Need'] },
  bn: { lines: ['একটি তারিখ,', 'প্রয়োজনীয়', 'সব ফরম্যাটে'] },
} as const;

export function dateFormatHeroArt(lang: Lang): SVGElement {
  // Victory Day, 16 December 1971.
  const f = formatDateText({ year: 1971, month: 12, day: 16 });
  return heroCanvas(
    'datefmt-hero-art',
    DATE[lang].lines,
    [grad('bh-cal', '#a78bfa', '#6d28d9'), shadow('bh-shadow')],
    [
      s(
        'g',
        { filter: 'url(#bh-shadow)' },
        card(280, 66, 120, 128),
        s('path', {
          d: 'M280 82 a16 16 0 0 1 16 -16 h88 a16 16 0 0 1 16 16 v24 h-120 z',
          fill: 'url(#bh-cal)',
        }),
        text(340, 96, lang === 'bn' ? 'ডিসে' : 'DEC', 15, {
          'text-anchor': 'middle',
          fill: '#ffffff',
          'font-weight': 800,
          'font-family': BN_FONT,
        }),
        text(340, 160, lang === 'bn' ? toBanglaDigits('16') : '16', 48, {
          'text-anchor': 'middle',
          class: 'sc-ink',
          'font-weight': 800,
          'font-family': BN_FONT,
        }),
      ),
      ...[
        [f.dmy, '#2563eb', 'en'],
        [f['long-bn'], '#7c3aed', 'bn'],
        [f['weekday-en'].split(',')[0] ?? '', '#0891b2', 'en'],
        [f.iso, '#16a34a', 'en'],
      ].map(([value, color, l], i) =>
        s(
          'g',
          { filter: 'url(#bh-shadow)' },
          s('rect', {
            x: 424,
            y: 62 + i * 42,
            width: 198,
            height: 32,
            rx: 16,
            fill: '#ffffff',
            stroke: color!,
            'stroke-width': 2,
          }),
          text(523, 83 + i * 42, value!, 14, {
            'text-anchor': 'middle',
            fill: color!,
            'font-weight': 700,
            'font-family': l === 'bn' ? BN_FONT : SANS,
          }),
        ),
      ),
      sparkle(410, 44, 8, '#f59e0b'),
      sparkle(284, 222, 7, '#a855f7'),
    ],
  );
}

// ---------------------------------------------------------------- Unicode Text Cleaner

const CLEAN = {
  en: { lines: ['Clean Up', 'Messy Text', 'Instantly'], before: 'Before', after: 'After' },
  bn: { lines: ['এলোমেলো লেখা', 'পরিষ্কার করুন', 'নিমেষেই'], before: 'আগে', after: 'পরে' },
} as const;

export function cleanHeroArt(lang: Lang): SVGElement {
  const t = CLEAN[lang];
  const messy = (x: number, y: number): SVGElement[] =>
    [0, 1, 2, 3].map((i) =>
      s(
        'g',
        {},
        s('rect', {
          x,
          y: y + i * 22,
          width: 60 - (i % 2) * 18,
          height: 8,
          rx: 4,
          fill: '#cbd5e1',
        }),
        s('circle', { cx: x + 74 - (i % 2) * 18, cy: y + 4 + i * 22, r: 4, fill: '#f43f5e' }),
        s('rect', {
          x: x + 86 - (i % 2) * 18,
          y: y + i * 22,
          width: 26,
          height: 8,
          rx: 4,
          fill: '#cbd5e1',
        }),
      ),
    );
  const tidy = (x: number, y: number): SVGElement[] =>
    [0, 1, 2, 3].map((i) =>
      s('rect', { x, y: y + i * 22, width: i === 3 ? 70 : 110, height: 8, rx: 4, fill: '#a78bfa' }),
    );
  return heroCanvas(
    'clean-hero-art',
    t.lines,
    [grad('bh-wand', '#fbbf24', '#f59e0b'), shadow('bh-shadow')],
    [
      s('g', { filter: 'url(#bh-shadow)' }, card(276, 70, 148, 140)),
      text(296, 96, t.before, 13, { fill: '#e11d48', 'font-weight': 800, 'font-family': BN_FONT }),
      ...messy(296, 112),
      s('g', { filter: 'url(#bh-shadow)' }, card(478, 70, 148, 140)),
      text(498, 96, t.after, 13, { fill: '#16a34a', 'font-weight': 800, 'font-family': BN_FONT }),
      ...tidy(498, 112),
      // Magic wand between the cards
      s('path', {
        d: 'M436 168 L466 120',
        stroke: '#1e1b4b',
        'stroke-width': 7,
        'stroke-linecap': 'round',
      }),
      s('path', {
        d: 'M460 128 L466 120',
        stroke: 'url(#bh-wand)',
        'stroke-width': 9,
        'stroke-linecap': 'round',
      }),
      sparkle(470, 108, 10, '#f59e0b'),
      sparkle(452, 92, 6, '#a855f7'),
      chip(390, 224, 124, 'NFC · ZWSP', '#7c3aed'),
    ],
  );
}

// ---------------------------------------------------------------- Bijoy ⇄ Unicode

const BIJOY = {
  en: { lines: ['Bijoy to', 'Unicode and', 'Back Again'] },
  bn: { lines: ['বিজয় থেকে', 'ইউনিকোড, আবার', 'উল্টো দিকেও'] },
} as const;

export function bijoyHeroArt(lang: Lang): SVGElement {
  const sample = 'Avgvi †mvbvi evsjv';
  return heroCanvas(
    'bijoy-hero-art',
    BIJOY[lang].lines,
    [grad('bh-purple', '#8b5cf6', '#6d28d9', true), shadow('bh-shadow')],
    [
      s(
        'g',
        { filter: 'url(#bh-shadow)' },
        card(276, 64, 168, 82),
        text(292, 88, 'SutonnyMJ', 12, { fill: '#64748b', 'font-weight': 700 }),
        text(292, 122, sample, 14, {
          class: 'sc-ink',
          'font-weight': 700,
          'font-family': 'ui-monospace, monospace',
        }),
        card(452, 150, 172, 82, 'url(#bh-purple)'),
        text(468, 174, 'Unicode', 12, { fill: '#ede9fe', 'font-weight': 700 }),
        text(468, 210, bijoyToUnicode(sample), 20, {
          fill: '#ffffff',
          'font-weight': 800,
          'font-family': BN_FONT,
        }),
      ),
      s('path', {
        d: 'M380 160 C 380 196, 410 200, 440 196',
        fill: 'none',
        stroke: '#8b5cf6',
        'stroke-width': 4,
        'stroke-linecap': 'round',
      }),
      s('path', {
        d: 'M432 186 l10 10 l-12 6',
        fill: 'none',
        stroke: '#8b5cf6',
        'stroke-width': 4,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
      s('path', {
        d: 'M540 138 C 540 104, 512 100, 454 102',
        fill: 'none',
        stroke: '#2563eb',
        'stroke-width': 4,
        'stroke-linecap': 'round',
        'stroke-dasharray': '2 9',
      }),
      chip(476, 74, 140, lang === 'bn' ? 'রেফ ও কার ঠিক জায়গায়' : 'Reph & kars fixed', '#7c3aed'),
      sparkle(626, 128, 8, '#f59e0b'),
      sparkle(288, 214, 7, '#a855f7'),
    ],
  );
}

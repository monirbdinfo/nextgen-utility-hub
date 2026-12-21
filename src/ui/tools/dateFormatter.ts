import { formatDateText, type DateTextFormat } from '../../calc/dateText';
import { defineStrings } from '../../i18n';
import { h } from '../../lib/dom';
import type { Lang } from '../../registry';
import { dateStrings, readDate, todayISO } from './dateShared';
import {
  bindMemo,
  dateInput,
  field,
  formActions,
  notes,
  resultPanel,
  wireForm,
  type ToolView,
} from './kit';
import { showcase } from './showcase';

const S = defineStrings({
  en: {
    date: 'Date',
    iso: 'ISO (YYYY-MM-DD)',
    dmy: 'Numeric (DD/MM/YYYY)',
    'dmy-bn': 'Numeric, Bangla digits',
    'long-en': 'English',
    'long-bn': 'Bangla',
    'weekday-en': 'English with weekday',
    'weekday-bn': 'Bangla with weekday',
    'words-en': 'In words (English)',
    'words-bn': 'In words (Bangla)',
    n1: 'All formats use the Gregorian (English) calendar. Month names in Bangla are the Gregorian months (জানুয়ারি, ফেব্রুয়ারি …).',
    n2: 'This tool does not convert to the Bangla calendar (বঙ্গাব্দ, e.g. ১ বৈশাখ).',
    n3: 'In words, the day and year are written as cardinal numbers (“Two October Two Thousand Twenty-Six”), as often requested on application forms.',
    formTitle: 'Pick a date',
    formIntro: 'Today is filled in. Choose any date to see it in every format.',
    resultTitle: 'The date in every format',
    f1Title: 'Nine formats',
    f1: 'Numeric, ISO, long dates, with weekday, and in words.',
    f2Title: 'Bangla and English',
    f2: 'Bangla month names and digits, or English, side by side.',
    f3Title: 'Date in words',
    f3: '“Sixteen December Nineteen Seventy-One”, as forms often ask.',
    f4Title: 'Copy any line',
    f4: 'Each format has its own copy button.',
    use1: 'Date of birth in words for application forms',
    use2: 'Dates for letters, notices and certificates',
    use3: 'ISO dates for spreadsheets and software',
    use4: 'Finding the weekday of a date',
    examplesIntro: 'Each example fills in a date and shows every format.',
    ex1: 'Victory Day',
    ex1Sub: '16 December 1971',
    ex2: 'International Mother Language Day',
    ex2Sub: '21 February 1952',
    ex3: 'Independence Day',
    ex3Sub: '26 March 1971',
    ex4: 'New Year',
    ex4Sub: '1 January 2027',
    howTitle: 'How is this calculated?',
    usesTitle: 'Common uses',
    examplesTitle: 'Try an example',
    relatedTitle: 'Related tools',
    relatedIntro: 'More tools in the Bangla Number & Text Toolkit.',
  },
  bn: {
    date: 'তারিখ',
    iso: 'ISO (YYYY-MM-DD)',
    dmy: 'সংখ্যায় (DD/MM/YYYY)',
    'dmy-bn': 'সংখ্যায়, বাংলা অঙ্ক',
    'long-en': 'ইংরেজি',
    'long-bn': 'বাংলা',
    'weekday-en': 'বারসহ ইংরেজি',
    'weekday-bn': 'বারসহ বাংলা',
    'words-en': 'কথায় (ইংরেজি)',
    'words-bn': 'কথায় (বাংলা)',
    n1: 'সব ফরম্যাট গ্রেগরিয়ান (ইংরেজি) ক্যালেন্ডার অনুযায়ী। বাংলায় মাসের নামগুলো গ্রেগরিয়ান মাস (জানুয়ারি, ফেব্রুয়ারি …)।',
    n2: 'এই টুল বাংলা সন (বঙ্গাব্দ, যেমন ১ বৈশাখ) রূপান্তর করে না।',
    n3: 'কথায় লেখার সময় দিন ও বছর সংখ্যাবাচক শব্দে লেখা হয় (“দুই অক্টোবর দুই হাজার ছাব্বিশ”), যা আবেদন ফর্মে প্রায়ই চাওয়া হয়।',
    formTitle: 'তারিখ বাছাই করুন',
    formIntro: 'আজকের তারিখ বসানো আছে। যেকোনো তারিখ দিলে সব ফরম্যাটে দেখাবে।',
    resultTitle: 'সব ফরম্যাটে তারিখ',
    f1Title: 'নয়টি ফরম্যাট',
    f1: 'সংখ্যায়, ISO, পূর্ণ তারিখ, বারসহ ও কথায়।',
    f2Title: 'বাংলা ও ইংরেজি',
    f2: 'বাংলা মাসের নাম ও অঙ্ক, বা ইংরেজি, পাশাপাশি।',
    f3Title: 'কথায় তারিখ',
    f3: '“ষোলো ডিসেম্বর উনিশশো একাত্তর”, যেমন ফর্মে প্রায়ই চাওয়া হয়।',
    f4Title: 'যেকোনো লাইন কপি',
    f4: 'প্রতিটি ফরম্যাটের নিজস্ব কপি বাটন আছে।',
    use1: 'আবেদন ফর্মে কথায় জন্ম তারিখ',
    use2: 'চিঠি, নোটিশ ও সনদের তারিখ',
    use3: 'স্প্রেডশিট ও সফটওয়্যারের জন্য ISO তারিখ',
    use4: 'কোনো তারিখ কোন বার তা জানা',
    examplesIntro: 'প্রতিটি উদাহরণ একটি তারিখ বসিয়ে সব ফরম্যাট দেখায়।',
    ex1: 'বিজয় দিবস',
    ex1Sub: '১৬ ডিসেম্বর ১৯৭১',
    ex2: 'আন্তর্জাতিক মাতৃভাষা দিবস',
    ex2Sub: '২১ ফেব্রুয়ারি ১৯৫২',
    ex3: 'স্বাধীনতা দিবস',
    ex3Sub: '২৬ মার্চ ১৯৭১',
    ex4: 'নতুন বছর',
    ex4Sub: '১ জানুয়ারি ২০২৭',
    howTitle: 'কীভাবে হিসাব করা হয়?',
    usesTitle: 'যে কাজে লাগে',
    examplesTitle: 'একটি উদাহরণ দেখুন',
    relatedTitle: 'সম্পর্কিত টুল',
    relatedIntro: 'বাংলা সংখ্যা ও টেক্সট টুলকিটের আরও টুল।',
  },
});

const ORDER: Array<[DateTextFormat, Lang | undefined]> = [
  ['dmy', 'en'],
  ['dmy-bn', 'bn'],
  ['iso', 'en'],
  ['long-en', 'en'],
  ['long-bn', 'bn'],
  ['weekday-en', 'en'],
  ['weekday-bn', 'bn'],
  ['words-en', 'en'],
  ['words-bn', 'bn'],
];

export const dateFormatter: ToolView = (ctx) => {
  const L = S(ctx.lang);
  const D = dateStrings(ctx.lang);
  const date = field(L('date'), dateInput({ id: 'fmt-date', required: '' }));
  bindMemo(date.control, ctx.memo, 'date', todayISO());

  const panel = resultPanel(ctx, ctx.t('calculate'));
  const form = h(
    'form',
    { class: 'tool-form', 'aria-label': ctx.t('calculate') },
    h('div', { class: 'field-grid' }, date.el),
  );
  form.append(
    formActions(ctx, {
      submitLabel: ctx.t('calculate'),
      panel,
      onReset() {
        date.control.value = todayISO();
        Object.assign(ctx.memo, { date: date.control.value, __done: '' });
        date.setError(null);
        panel.clear();
        date.control.focus();
      },
    }),
  );

  wireForm(
    form,
    ctx.memo,
    () => {
      const r = readDate(date.control.value);
      if ('error' in r) return [[date, D(r.error)]];
      const f = formatDateText(r.date);
      panel.show(
        ORDER.map(([k, lang], i) => ({
          label: L(k),
          value: f[k],
          lang,
          copy: true,
          primary: i === 0,
        })),
      );
      return null;
    },
    [date],
  );

  const layout = h(
    'div',
    { class: 'tool-layout' },
    form,
    panel.el,
    notes(ctx, [L('n1'), L('n2'), L('n3')]),
  );
  return showcase(ctx, layout, {
    id: 'date-formatter',
    category: 'bangla',
    form: { icon: 'calendar', title: L('formTitle'), intro: L('formIntro') },
    result: { icon: 'doc', title: L('resultTitle') },
    features: [
      ['list-check', 'blue', L('f1Title'), L('f1')],
      ['bangla', 'violet', L('f2Title'), L('f2')],
      ['words', 'amber', L('f3Title'), L('f3')],
      ['copy', 'green', L('f4Title'), L('f4')],
    ],
    how: { title: L('howTitle') },
    uses: { title: L('usesTitle'), items: [L('use1'), L('use2'), L('use3'), L('use4')] },
    examples: {
      title: L('examplesTitle'),
      intro: L('examplesIntro'),
      items: [
        { badge: '🇧🇩', title: L('ex1'), sub: L('ex1Sub'), values: { 'fmt-date': '1971-12-16' } },
        { badge: '🌺', title: L('ex2'), sub: L('ex2Sub'), values: { 'fmt-date': '1952-02-21' } },
        { badge: '🎉', title: L('ex3'), sub: L('ex3Sub'), values: { 'fmt-date': '1971-03-26' } },
        { badge: '🎆', title: L('ex4'), sub: L('ex4Sub'), values: { 'fmt-date': '2027-01-01' } },
      ],
    },
    related: { title: L('relatedTitle'), intro: L('relatedIntro') },
  });
};

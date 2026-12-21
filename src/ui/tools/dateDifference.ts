import { dateDifference } from '../../calc/dates';
import { defineStrings } from '../../i18n';
import { h } from '../../lib/dom';
import { countLabel, dateStrings, formatSpan, longDate, readDate, todayISO } from './dateShared';
import { showcase } from './showcase';
import {
  bindMemo,
  checkbox,
  dateInput,
  field,
  formActions,
  notes,
  resultPanel,
  wireForm,
  type Field,
  type ToolView,
} from './kit';

const S = defineStrings({
  en: {
    start: 'Start date',
    end: 'End date',
    inclusive: 'Include the end date (count both days)',
    difference: 'Difference',
    totalDays: 'Total days',
    weeks: 'In weeks',
    weeksValue: '{weeks} and {days}',
    totalMonths: 'Whole months',
    from: 'From',
    to: 'To',
    reversed: 'The end date was before the start date, so the dates were swapped.',
    exclusiveNote: 'End date not counted: 1 January → 2 January is 1 day.',
    inclusiveNote: 'Both dates counted: 1 January → 2 January is 2 days.',
    n1: 'By default the end date is excluded (1 Jan → 2 Jan = 1 day). Tick “Include the end date” to count both days, which adds one day.',
    n2: 'Years, months and days are counted from the start date. If a month does not have the start day (for example the 31st), its last day is used: 31 January → 28 February is 1 month.',
    n3: 'Total days are exact and account for leap years. Gregorian calendar; no time of day or time zone is involved.',
    formTitle: 'Choose two dates',
    formIntro: 'Pick a start and an end date. The end date is today until you change it.',
    resultTitle: 'Time between the dates',
    f1Title: 'Years, months, days',
    f1: 'The gap as a calendar span, plus total days, weeks and whole months.',
    f2Title: 'Inclusive option',
    f2: 'Count both the start and the end day, for leave, contracts and bookings.',
    f3Title: 'Any order',
    f3: 'Enter the dates either way round; they are swapped and you are told.',
    f4Title: 'Leap years handled',
    f4: 'Month lengths and 29 February are counted exactly, in your browser.',
    howTitle: 'How is this calculated?',
    usesTitle: 'Common uses',
    use1: 'Days left until a deadline, exam or event',
    use2: 'Length of service, a contract or a notice period',
    use3: 'Number of leave days, counting both ends',
    use4: 'How long ago something happened',
    examplesTitle: 'Try an example',
    examplesIntro: 'Each example fills in both dates and calculates straight away.',
    ex1: 'One calendar year',
    ex1Sub: '1 Jan 2026 → 1 Jan 2027',
    ex2: 'February in a leap year',
    ex2Sub: '1 Feb 2028 → 1 Mar 2028',
    ex3: 'Three-month notice',
    ex3Sub: '15 Jan 2026 → 15 Apr 2026',
    ex4: 'Since Independence Day',
    ex4Sub: '26 Mar 1971 → 26 Mar 2026',
    relatedTitle: 'Related tools',
    relatedIntro: 'More tools in General Utilities.',
  },
  bn: {
    start: 'শুরুর তারিখ',
    end: 'শেষের তারিখ',
    inclusive: 'শেষের তারিখও গণনা করুন (দুই দিনই ধরা হবে)',
    difference: 'ব্যবধান',
    totalDays: 'মোট দিন',
    weeks: 'সপ্তাহে',
    weeksValue: '{weeks} ও {days}',
    totalMonths: 'পূর্ণ মাস',
    from: 'থেকে',
    to: 'পর্যন্ত',
    reversed: 'শেষের তারিখ শুরুর তারিখের আগে ছিল, তাই তারিখ দুটি অদলবদল করা হয়েছে।',
    exclusiveNote: 'শেষের তারিখ গণনা করা হয়নি: ১ জানুয়ারি → ২ জানুয়ারি = ১ দিন।',
    inclusiveNote: 'দুই তারিখই গণনা করা হয়েছে: ১ জানুয়ারি → ২ জানুয়ারি = ২ দিন।',
    n1: 'স্বাভাবিকভাবে শেষের তারিখ গণনা হয় না (১ জানু → ২ জানু = ১ দিন)। দুই দিনই গণনা করতে “শেষের তারিখও গণনা করুন” টিক দিন; এতে এক দিন যোগ হয়।',
    n2: 'শুরুর তারিখ থেকে বছর, মাস ও দিন গোনা হয়। কোনো মাসে শুরুর দিনটি না থাকলে (যেমন ৩১ তারিখ) সেই মাসের শেষ দিন ধরা হয়: ৩১ জানুয়ারি → ২৮ ফেব্রুয়ারি = ১ মাস।',
    n3: 'মোট দিন সঠিক এবং অধিবর্ষ বিবেচনা করে। গ্রেগরিয়ান ক্যালেন্ডার; সময় বা টাইম জোন বিবেচনা করা হয় না।',
    formTitle: 'দুটি তারিখ বাছাই করুন',
    formIntro: 'শুরু ও শেষের তারিখ দিন। পরিবর্তন না করলে শেষের তারিখ আজকের তারিখ থাকে।',
    resultTitle: 'দুই তারিখের ব্যবধান',
    f1Title: 'বছর, মাস, দিন',
    f1: 'ক্যালেন্ডার অনুযায়ী ব্যবধান, সঙ্গে মোট দিন, সপ্তাহ ও পূর্ণ মাস।',
    f2Title: 'শেষ দিনসহ গণনা',
    f2: 'ছুটি, চুক্তি বা বুকিংয়ের জন্য শুরু ও শেষ দুই দিনই গুনুন।',
    f3Title: 'যেকোনো ক্রমে',
    f3: 'তারিখ উল্টো দিলেও চলবে; অদলবদল করে জানিয়ে দেওয়া হয়।',
    f4Title: 'অধিবর্ষসহ নির্ভুল',
    f4: 'মাসের দৈর্ঘ্য ও ২৯ ফেব্রুয়ারি সঠিকভাবে গোনা হয়, আপনার ব্রাউজারেই।',
    howTitle: 'কীভাবে হিসাব করা হয়?',
    usesTitle: 'যে কাজে লাগে',
    use1: 'ডেডলাইন, পরীক্ষা বা অনুষ্ঠানের আর কত দিন বাকি',
    use2: 'চাকরির মেয়াদ, চুক্তি বা নোটিশ পিরিয়ডের দৈর্ঘ্য',
    use3: 'দুই প্রান্তসহ ছুটির দিনের সংখ্যা',
    use4: 'কোনো ঘটনা কত দিন আগে ঘটেছে',
    examplesTitle: 'একটি উদাহরণ দেখুন',
    examplesIntro: 'প্রতিটি উদাহরণ দুটি তারিখ বসিয়ে সঙ্গে সঙ্গে হিসাব করে।',
    ex1: 'এক ক্যালেন্ডার বছর',
    ex1Sub: '১ জানু ২০২৬ → ১ জানু ২০২৭',
    ex2: 'অধিবর্ষের ফেব্রুয়ারি',
    ex2Sub: '১ ফেব্রু ২০২৮ → ১ মার্চ ২০২৮',
    ex3: 'তিন মাসের নোটিশ',
    ex3Sub: '১৫ জানু ২০২৬ → ১৫ এপ্রিল ২০২৬',
    ex4: 'স্বাধীনতা দিবস থেকে',
    ex4Sub: '২৬ মার্চ ১৯৭১ → ২৬ মার্চ ২০২৬',
    relatedTitle: 'সম্পর্কিত টুল',
    relatedIntro: 'সাধারণ ইউটিলিটির আরও টুল।',
  },
});

export const dateDifferenceTool: ToolView = (ctx) => {
  const L = S(ctx.lang);
  const D = dateStrings(ctx.lang);
  const start = field(L('start'), dateInput({ id: 'diff-start', name: 'start', required: '' }));
  const end = field(L('end'), dateInput({ id: 'diff-end', name: 'end', required: '' }));
  const incl = checkbox(L('inclusive'), { id: 'diff-inclusive', name: 'inclusive' });
  bindMemo(start.control, ctx.memo, 'start');
  bindMemo(end.control, ctx.memo, 'end', todayISO());
  bindMemo(incl.input, ctx.memo, 'inclusive', '0');

  const panel = resultPanel(ctx, ctx.t('calculate'));
  const form = h(
    'form',
    { class: 'tool-form', 'aria-label': ctx.t('calculate') },
    h('div', { class: 'field-grid' }, start.el, end.el),
    incl.el,
  );
  form.append(
    formActions(ctx, {
      submitLabel: ctx.t('calculate'),
      panel,
      onReset() {
        start.control.value = '';
        end.control.value = todayISO();
        incl.input.checked = false;
        Object.assign(ctx.memo, { start: '', end: end.control.value, inclusive: '0', __done: '' });
        [start, end].forEach((f) => f.setError(null));
        panel.clear();
        start.control.focus();
      },
    }),
  );

  wireForm(
    form,
    ctx.memo,
    () => {
      const errors: Array<[Field, string]> = [];
      const a = readDate(start.control.value);
      const b = readDate(end.control.value);
      if ('error' in a) errors.push([start, D(a.error)]);
      if ('error' in b) errors.push([end, D(b.error)]);
      if (!('date' in a) || !('date' in b)) return errors;
      const r = dateDifference(a.date, b.date, { inclusive: incl.input.checked });
      const [from, to] = r.reversed ? [b.date, a.date] : [a.date, b.date];
      panel.show(
        [
          { label: L('difference'), value: formatSpan(ctx.lang, r.span), primary: true },
          { label: L('totalDays'), value: countLabel(ctx.lang, r.span.totalDays, 'day') },
          {
            label: L('weeks'),
            value: L('weeksValue', {
              weeks: countLabel(ctx.lang, r.weeks, 'week'),
              days: countLabel(ctx.lang, r.remainingDays, 'day'),
            }),
          },
          { label: L('totalMonths'), value: countLabel(ctx.lang, r.span.totalMonths, 'month') },
          { label: L('from'), value: longDate(ctx.lang, from) },
          { label: L('to'), value: longDate(ctx.lang, to) },
        ],
        [
          ...(r.reversed ? [L('reversed')] : []),
          L(r.inclusive ? 'inclusiveNote' : 'exclusiveNote'),
        ],
      );
      return null;
    },
    [start, end],
  );

  const layout = h(
    'div',
    { class: 'tool-layout' },
    form,
    panel.el,
    notes(ctx, [L('n1'), L('n2'), L('n3')]),
  );
  return showcase(ctx, layout, {
    id: 'date-difference',
    category: 'general',
    form: { icon: 'calendar-range', title: L('formTitle'), intro: L('formIntro') },
    result: { icon: 'clock', title: L('resultTitle') },
    features: [
      ['calendar-range', 'blue', L('f1Title'), L('f1')],
      ['check', 'green', L('f2Title'), L('f2')],
      ['swap', 'violet', L('f3Title'), L('f3')],
      ['calendar', 'amber', L('f4Title'), L('f4')],
    ],
    how: { title: L('howTitle') },
    uses: { title: L('usesTitle'), items: [L('use1'), L('use2'), L('use3'), L('use4')] },
    examples: {
      title: L('examplesTitle'),
      intro: L('examplesIntro'),
      items: [
        {
          badge: '📅',
          title: L('ex1'),
          sub: L('ex1Sub'),
          values: { 'diff-start': '2026-01-01', 'diff-end': '2027-01-01' },
        },
        {
          badge: '🗓️',
          title: L('ex2'),
          sub: L('ex2Sub'),
          values: { 'diff-start': '2028-02-01', 'diff-end': '2028-03-01' },
        },
        {
          badge: '📝',
          title: L('ex3'),
          sub: L('ex3Sub'),
          values: { 'diff-start': '2026-01-15', 'diff-end': '2026-04-15' },
        },
        {
          badge: '🇧🇩',
          title: L('ex4'),
          sub: L('ex4Sub'),
          values: { 'diff-start': '1971-03-26', 'diff-end': '2026-03-26' },
        },
      ],
    },
    related: { title: L('relatedTitle'), intro: L('relatedIntro') },
  });
};

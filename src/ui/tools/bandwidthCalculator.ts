import { dataUsageGB, downloadSeconds, formatDuration } from '../../calc/bandwidth';
import { toBanglaDigits } from '../../calc/digits';
import { defineStrings } from '../../i18n';
import { h } from '../../lib/dom';
import { bindMemo, field, select, textInput, type ToolView } from './kit';
import { scTile, showcase } from './showcase';

const S = defineStrings({
  en: {
    download: 'Download time estimate',
    size: 'File size',
    unit: 'Size unit',
    speed: 'Internet speed (Mbps)',
    usage: 'Data usage estimate',
    hours: 'Hours of use',
    average: 'Average speed (Mbps)',
    time: 'Estimated download time',
    used: 'Estimated data used',
    hint: 'Uses decimal MB/GB/TB and assumes the full stated speed; real results vary with network overhead.',
    formTitle: 'Your connection',
    formIntro: 'Work out how long a download takes, or how much data a connection uses.',
    resultTitle: 'Estimates',
    timeSub: '{size} {unit} at {speed} Mbps',
    usedSub: '{hours} h at {speed} Mbps',
    f1Title: 'Download time',
    f1: 'How long a file of any size takes at your internet speed.',
    f2Title: 'Data usage',
    f2: 'How many GB a connection uses in a number of hours.',
    f3Title: 'Mbps vs MB/s',
    f3: 'Speeds are in megabits; file sizes in megabytes. 8 bits make a byte.',
    f4Title: 'Instant',
    f4: 'Updates as you type. Nothing is measured or sent.',
    howTitle: 'How is this calculated?',
    how1: 'Download time = file size in bits ÷ speed in bits per second. 1 GB = 1,000,000,000 bytes = 8,000,000,000 bits; 1 Mbps = 1,000,000 bits per second.',
    how2: 'Data used = speed × time ÷ 8, in decimal gigabytes (1 GB = 1,000 MB).',
    how3: 'Both assume the full stated speed. Real downloads are usually slower because of protocol overhead, Wi-Fi and server limits; use the Internet Speed Test to measure your real speed.',
    usesTitle: 'Common uses',
    use1: 'How long a movie, game or update will take',
    use2: 'Whether a mobile data pack is enough',
    use3: 'Comparing broadband packages by speed',
    use4: 'Planning large uploads and backups',
    examplesTitle: 'Try an example',
    examplesIntro: 'Each example fills in typical values.',
    ex1: 'HD movie',
    ex1Sub: '2 GB at 20 Mbps',
    ex2: 'Large game',
    ex2Sub: '50 GB at 100 Mbps',
    ex3: 'Phone update',
    ex3Sub: '500 MB at 10 Mbps',
    ex4: 'A day of streaming',
    ex4Sub: '4 hours at 5 Mbps',
    relatedTitle: 'Related tools',
    relatedIntro: 'More tools in General Utilities.',
  },
  bn: {
    download: 'ডাউনলোড সময়ের হিসাব',
    size: 'ফাইলের আকার',
    unit: 'আকারের একক',
    speed: 'ইন্টারনেট গতি (Mbps)',
    usage: 'ডেটা ব্যবহারের হিসাব',
    hours: 'ব্যবহারের ঘণ্টা',
    average: 'গড় গতি (Mbps)',
    time: 'আনুমানিক ডাউনলোড সময়',
    used: 'আনুমানিক ডেটা ব্যবহার',
    hint: 'দশমিক MB/GB/TB এবং পূর্ণ নির্ধারিত গতি ধরে হিসাব করা হয়; বাস্তব ফল ভিন্ন হতে পারে।',
    formTitle: 'আপনার সংযোগ',
    formIntro: 'ডাউনলোডে কত সময় লাগবে, বা সংযোগে কত ডেটা খরচ হবে তা জানুন।',
    resultTitle: 'আনুমানিক হিসাব',
    timeSub: '{speed} Mbps গতিতে {size} {unit}',
    usedSub: '{speed} Mbps গতিতে {hours} ঘণ্টা',
    f1Title: 'ডাউনলোড সময়',
    f1: 'আপনার ইন্টারনেট গতিতে যেকোনো আকারের ফাইলে কত সময় লাগে।',
    f2Title: 'ডেটা ব্যবহার',
    f2: 'নির্দিষ্ট ঘণ্টায় একটি সংযোগে কত GB খরচ হয়।',
    f3Title: 'Mbps বনাম MB/s',
    f3: 'গতি মেগাবিটে, ফাইলের আকার মেগাবাইটে। ৮ বিটে ১ বাইট।',
    f4Title: 'তাৎক্ষণিক',
    f4: 'লেখার সঙ্গে সঙ্গে হালনাগাদ হয়। কিছু মাপা বা পাঠানো হয় না।',
    howTitle: 'কীভাবে হিসাব করা হয়?',
    how1: 'ডাউনলোড সময় = ফাইলের আকার (বিটে) ÷ গতি (বিট প্রতি সেকেন্ড)। ১ GB = ১,০০,০০,০০,০০০ বাইট = ৮,০০,০০,০০,০০০ বিট; ১ Mbps = ১০,০০,০০০ বিট প্রতি সেকেন্ড।',
    how2: 'ডেটা ব্যবহার = গতি × সময় ÷ ৮, দশমিক গিগাবাইটে (১ GB = ১,০০০ MB)।',
    how3: 'দুটিই পূর্ণ নির্ধারিত গতি ধরে। প্রোটোকল ওভারহেড, ওয়াই-ফাই ও সার্ভারের কারণে বাস্তবে সাধারণত ধীর হয়; আসল গতি মাপতে ইন্টারনেট স্পিড টেস্ট ব্যবহার করুন।',
    usesTitle: 'যে কাজে লাগে',
    use1: 'মুভি, গেম বা আপডেট নামাতে কত সময় লাগবে',
    use2: 'মোবাইল ডেটা প্যাক যথেষ্ট কিনা',
    use3: 'গতি অনুযায়ী ব্রডব্যান্ড প্যাকেজ তুলনা',
    use4: 'বড় আপলোড ও ব্যাকআপের পরিকল্পনা',
    examplesTitle: 'একটি উদাহরণ দেখুন',
    examplesIntro: 'প্রতিটি উদাহরণ সাধারণ মান বসিয়ে দেয়।',
    ex1: 'এইচডি মুভি',
    ex1Sub: '২০ Mbps গতিতে ২ GB',
    ex2: 'বড় গেম',
    ex2Sub: '১০০ Mbps গতিতে ৫০ GB',
    ex3: 'ফোন আপডেট',
    ex3Sub: '১০ Mbps গতিতে ৫০০ MB',
    ex4: 'এক দিনের স্ট্রিমিং',
    ex4Sub: '৫ Mbps গতিতে ৪ ঘণ্টা',
    relatedTitle: 'সম্পর্কিত টুল',
    relatedIntro: 'সাধারণ ইউটিলিটির আরও টুল।',
  },
});

/** formatDuration() writes English units; show Bangla units and digits in Bangla. */
function localDuration(text: string, lang: 'en' | 'bn'): string {
  if (lang === 'en') return text;
  return toBanglaDigits(
    text
      .replace(/ d\b/g, ' দিন')
      .replace(/ h\b/g, ' ঘণ্টা')
      .replace(/ min\b/g, ' মিনিট')
      .replace(/ s\b/g, ' সেকেন্ড'),
  );
}

export const bandwidthCalculator: ToolView = (ctx) => {
  const L = S(ctx.lang);
  const local = (x: string): string => (ctx.lang === 'bn' ? toBanglaDigits(x) : x);
  const size = textInput({ id: 'bw-size', inputmode: 'decimal' });
  const unit = select(
    [
      ['MB', 'MB'],
      ['GB', 'GB'],
      ['TB', 'TB'],
    ],
    { id: 'bw-unit' },
  );
  const speed = textInput({ id: 'bw-speed', inputmode: 'decimal' });
  const hours = textInput({ id: 'bw-hours', inputmode: 'decimal' });
  const average = textInput({ id: 'bw-average', inputmode: 'decimal' });

  bindMemo(size, ctx.memo, 'size', '1');
  bindMemo(unit, ctx.memo, 'unit', 'GB');
  bindMemo(speed, ctx.memo, 'speed', '100');
  bindMemo(hours, ctx.memo, 'hours', '1');
  bindMemo(average, ctx.memo, 'average', '10');

  const timeTile = scTile(L('time'), '—', 'blue', 'download');
  const usedTile = scTile(L('used'), '—', 'green', 'chart');
  const time = timeTile.querySelector('dd > span:last-child') as HTMLElement;
  const used = usedTile.querySelector('dd > span:last-child') as HTMLElement;
  time.classList.add('result-value');
  used.classList.add('result-value');
  time.id = 'bw-time';
  used.id = 'bw-used';
  const timeSub = h('p', { class: 'sc-tile-sub' });
  const usedSub = h('p', { class: 'sc-tile-sub' });
  timeTile.append(timeSub);
  usedTile.append(usedSub);

  function update(): void {
    const a = Number(size.value);
    const b = Number(speed.value);
    const c = Number(hours.value);
    const d = Number(average.value);
    try {
      const ok = size.value.trim() && speed.value.trim();
      time.textContent = ok
        ? localDuration(
            formatDuration(downloadSeconds(a, unit.value as 'MB' | 'GB' | 'TB', b)),
            ctx.lang,
          )
        : '—';
      timeSub.textContent = ok
        ? local(
            L('timeSub', { size: size.value.trim(), unit: unit.value, speed: speed.value.trim() }),
          )
        : '';
    } catch {
      time.textContent = '—';
      timeSub.textContent = '';
    }
    try {
      const ok = hours.value.trim() && average.value.trim();
      used.textContent = ok
        ? `${dataUsageGB(d, c).toLocaleString(ctx.lang === 'bn' ? 'bn-BD' : 'en-US', {
            maximumFractionDigits: 3,
          })} GB`
        : '—';
      usedSub.textContent = ok
        ? local(L('usedSub', { hours: hours.value.trim(), speed: average.value.trim() }))
        : '';
    } catch {
      used.textContent = '—';
      usedSub.textContent = '';
    }
  }

  for (const control of [size, unit, speed, hours, average]) {
    control.addEventListener('input', update);
    control.addEventListener('change', update);
  }
  update();

  const layout = h(
    'div',
    { class: 'tool-layout' },
    h(
      'div',
      { class: 'tool-form' },
      h(
        'fieldset',
        { class: 'sc-fieldset' },
        h('legend', {}, L('download')),
        h('div', { class: 'field-grid' }, field(L('size'), size).el, field(L('unit'), unit).el),
        h('div', { class: 'field-grid' }, field(L('speed'), speed, { hint: L('hint') }).el),
      ),
      h(
        'fieldset',
        { class: 'sc-fieldset' },
        h('legend', {}, L('usage')),
        h(
          'div',
          { class: 'field-grid' },
          field(L('hours'), hours).el,
          field(L('average'), average).el,
        ),
      ),
    ),
    h(
      'section',
      { class: 'result', 'aria-live': 'polite' },
      h('h2', { class: 'result-title' }, L('resultTitle')),
      h('dl', { class: 'sc-tiles sc-tiles-wide' }, timeTile, usedTile),
    ),
  );

  return showcase(ctx, layout, {
    id: 'bandwidth-calculator',
    category: 'general',
    form: { icon: 'wifi', title: L('formTitle'), intro: L('formIntro') },
    result: { icon: 'clock', title: L('resultTitle') },
    features: [
      ['download', 'blue', L('f1Title'), L('f1')],
      ['chart', 'green', L('f2Title'), L('f2')],
      ['swap', 'violet', L('f3Title'), L('f3')],
      ['bolt', 'amber', L('f4Title'), L('f4')],
    ],
    how: { title: L('howTitle'), paragraphs: [L('how1'), L('how2'), L('how3')] },
    uses: { title: L('usesTitle'), items: [L('use1'), L('use2'), L('use3'), L('use4')] },
    examples: {
      title: L('examplesTitle'),
      intro: L('examplesIntro'),
      items: [
        {
          badge: '🎬',
          title: L('ex1'),
          sub: L('ex1Sub'),
          values: { 'bw-size': '2', 'bw-unit': 'GB', 'bw-speed': '20' },
        },
        {
          badge: '🎮',
          title: L('ex2'),
          sub: L('ex2Sub'),
          values: { 'bw-size': '50', 'bw-unit': 'GB', 'bw-speed': '100' },
        },
        {
          badge: '📱',
          title: L('ex3'),
          sub: L('ex3Sub'),
          values: { 'bw-size': '500', 'bw-unit': 'MB', 'bw-speed': '10' },
        },
        {
          badge: '📺',
          title: L('ex4'),
          sub: L('ex4Sub'),
          values: { 'bw-hours': '4', 'bw-average': '5' },
        },
      ],
    },
    related: { title: L('relatedTitle'), intro: L('relatedIntro') },
  });
};

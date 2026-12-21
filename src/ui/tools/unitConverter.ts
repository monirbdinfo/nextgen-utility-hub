import { convertUnit, unitIds, type UnitKind } from '../../calc/unitConvert';
import { defineStrings } from '../../i18n';
import { h } from '../../lib/dom';
import { icon } from '../icons';
import { bindMemo, copyText, field, select, textInput, type ToolView } from './kit';
import { showcase } from './showcase';

const S = defineStrings({
  en: {
    kind: 'Category',
    value: 'Value',
    from: 'From',
    to: 'To',
    result: 'Converted value',
    copy: 'Copy result',
    invalid: 'Enter a valid number.',
    length: 'Length',
    weight: 'Weight',
    temperature: 'Temperature',
    data: 'Digital storage',
    swap: 'Swap units',
    rate: '1 {from} = {value} {to}',
    formTitle: 'What to convert',
    formIntro: 'Choose a category, type a value and pick the two units.',
    resultTitle: 'Result',
    f1Title: 'Four categories',
    f1: 'Length, weight, temperature and digital storage in one place.',
    f2Title: 'Exact factors',
    f2: 'International definitions: 1 in = 2.54 cm, 1 lb = 0.45359237 kg.',
    f3Title: 'Swap in one click',
    f3: 'Turn a conversion round without retyping anything.',
    f4Title: 'Live results',
    f4: 'Converts as you type, entirely in your browser.',
    howTitle: 'How is this calculated?',
    how1: 'Each value is turned into a base unit (metre, kilogram, byte) and then into the target unit, using exact international factors: 1 inch = 2.54 cm, 1 foot = 0.3048 m, 1 mile = 1,609.344 m, 1 pound = 0.45359237 kg.',
    how2: 'Temperature uses formulas, not factors: °F = °C × 9/5 + 32 and K = °C + 273.15.',
    how3: 'Storage: KB, MB, GB and TB are decimal (1 GB = 1,000 MB), as on product boxes; KiB, MiB, GiB and TiB are binary (1 GiB = 1,024 MiB), as many computers report. Results show up to 12 significant digits.',
    usesTitle: 'Common uses',
    use1: 'Height in feet and inches to centimetres',
    use2: 'Body weight or luggage in kg and pounds',
    use3: 'Fever temperature in °C and °F',
    use4: 'Why a 1 TB drive shows as 931 GiB',
    examplesTitle: 'Try an example',
    examplesIntro: 'Each example fills in a conversion.',
    ex1: 'Height',
    ex1Sub: '5.5 ft → cm',
    ex2: 'Body weight',
    ex2Sub: '70 kg → lb',
    ex3: 'Fever',
    ex3Sub: '101 °F → °C',
    ex4: 'Hard drive',
    ex4Sub: '1 TB → GiB',
    relatedTitle: 'Related tools',
    relatedIntro: 'More tools in General Utilities.',
  },
  bn: {
    kind: 'ধরন',
    value: 'মান',
    from: 'যে একক থেকে',
    to: 'যে এককে',
    result: 'রূপান্তরিত মান',
    copy: 'ফলাফল কপি',
    invalid: 'সঠিক সংখ্যা লিখুন।',
    length: 'দৈর্ঘ্য',
    weight: 'ওজন',
    temperature: 'তাপমাত্রা',
    data: 'ডিজিটাল স্টোরেজ',
    swap: 'একক অদলবদল',
    rate: '১ {from} = {value} {to}',
    formTitle: 'কী রূপান্তর করবেন',
    formIntro: 'ধরন বাছাই করুন, মান লিখুন এবং দুটি একক বেছে নিন।',
    resultTitle: 'ফলাফল',
    f1Title: 'চার ধরনের একক',
    f1: 'দৈর্ঘ্য, ওজন, তাপমাত্রা ও ডিজিটাল স্টোরেজ এক জায়গায়।',
    f2Title: 'নির্ভুল গুণক',
    f2: 'আন্তর্জাতিক সংজ্ঞা: ১ ইঞ্চি = ২.৫৪ সেমি, ১ পাউন্ড = ০.৪৫৩৫৯২৩৭ কেজি।',
    f3Title: 'এক ক্লিকে অদলবদল',
    f3: 'কিছু না লিখেই রূপান্তর উল্টে নিন।',
    f4Title: 'সঙ্গে সঙ্গে ফল',
    f4: 'লেখার সঙ্গে সঙ্গে রূপান্তর হয়, সম্পূর্ণ আপনার ব্রাউজারে।',
    howTitle: 'কীভাবে হিসাব করা হয়?',
    how1: 'প্রতিটি মান আগে মূল এককে (মিটার, কিলোগ্রাম, বাইট) এবং পরে কাঙ্ক্ষিত এককে রূপান্তর হয়, নির্ভুল আন্তর্জাতিক গুণকে: ১ ইঞ্চি = ২.৫৪ সেমি, ১ ফুট = ০.৩০৪৮ মি, ১ মাইল = ১,৬০৯.৩৪৪ মি, ১ পাউন্ড = ০.৪৫৩৫৯২৩৭ কেজি।',
    how2: 'তাপমাত্রায় গুণক নয়, সূত্র ব্যবহার হয়: °F = °C × ৯/৫ + ৩২ এবং K = °C + ২৭৩.১৫।',
    how3: 'স্টোরেজ: KB, MB, GB ও TB দশমিক (১ GB = ১,০০০ MB), যেমন পণ্যের বাক্সে লেখা থাকে; KiB, MiB, GiB ও TiB বাইনারি (১ GiB = ১,০২৪ MiB), যেমন অনেক কম্পিউটার দেখায়। ফলাফলে সর্বোচ্চ ১২টি গুরুত্বপূর্ণ অঙ্ক দেখানো হয়।',
    usesTitle: 'যে কাজে লাগে',
    use1: 'ফুট-ইঞ্চিতে উচ্চতা সেন্টিমিটারে',
    use2: 'শরীরের বা লাগেজের ওজন কেজি ও পাউন্ডে',
    use3: 'জ্বরের তাপমাত্রা °C ও °F-এ',
    use4: '১ TB ড্রাইভ কেন ৯৩১ GiB দেখায়',
    examplesTitle: 'একটি উদাহরণ দেখুন',
    examplesIntro: 'প্রতিটি উদাহরণ একটি রূপান্তর বসিয়ে দেয়।',
    ex1: 'উচ্চতা',
    ex1Sub: '৫.৫ ফুট → সেমি',
    ex2: 'শরীরের ওজন',
    ex2Sub: '৭০ কেজি → পাউন্ড',
    ex3: 'জ্বর',
    ex3Sub: '১০১ °F → °C',
    ex4: 'হার্ড ড্রাইভ',
    ex4Sub: '১ TB → GiB',
    relatedTitle: 'সম্পর্কিত টুল',
    relatedIntro: 'সাধারণ ইউটিলিটির আরও টুল।',
  },
});

const LABEL: Record<string, string> = {
  mm: 'mm',
  cm: 'cm',
  m: 'm',
  km: 'km',
  in: 'in',
  ft: 'ft',
  yd: 'yd',
  mi: 'mi',
  mg: 'mg',
  g: 'g',
  kg: 'kg',
  t: 'tonne',
  oz: 'oz',
  lb: 'lb',
  c: '°C',
  f: '°F',
  k: 'K',
  B: 'B',
  KB: 'KB',
  MB: 'MB',
  GB: 'GB',
  TB: 'TB',
  KiB: 'KiB',
  MiB: 'MiB',
  GiB: 'GiB',
  TiB: 'TiB',
};

export const unitConverter: ToolView = (ctx) => {
  const L = S(ctx.lang);
  const kind = select(
    [
      ['length', L('length')],
      ['weight', L('weight')],
      ['temperature', L('temperature')],
      ['data', L('data')],
    ],
    { id: 'unit-kind' },
  );
  const value = textInput({ id: 'unit-value', inputmode: 'decimal' });
  const from = select([], { id: 'unit-from' });
  const to = select([], { id: 'unit-to' });
  const result = h('output', { class: 'result-value', id: 'unit-result', 'aria-live': 'polite' });
  const rate = h('p', { class: 'sc-tile-sub', id: 'unit-rate' });
  const status = h('p', { class: 'copy-status', role: 'status' });
  const fmt = new Intl.NumberFormat(ctx.lang === 'bn' ? 'bn-BD' : 'en-US', {
    maximumSignificantDigits: 12,
  });

  bindMemo(kind, ctx.memo, 'kind', 'length');
  bindMemo(value, ctx.memo, 'value', '1');
  // The unit lists are filled later by options(), so remember the starting units now.
  ctx.memo.from ??= 'm';
  ctx.memo.to ??= 'km';
  bindMemo(from, ctx.memo, 'from', 'm');
  bindMemo(to, ctx.memo, 'to', 'km');

  function update(): void {
    const k = kind.value as UnitKind;
    const unitName = (id: string): string => LABEL[id] ?? id;
    // The rate line (1 from = x to) for factor-based categories; temperature has no single rate.
    rate.textContent =
      k === 'temperature'
        ? ''
        : L('rate', {
            from: unitName(from.value),
            to: unitName(to.value),
            value: fmt.format(convertUnit(1, k, from.value, to.value)),
          });
    const number = Number(value.value);
    if (!value.value.trim() || !Number.isFinite(number)) {
      result.textContent = '—';
      status.textContent = L('invalid');
      return;
    }
    try {
      const converted = convertUnit(number, k, from.value, to.value);
      result.textContent = `${fmt.format(converted)} ${unitName(to.value)}`;
      status.textContent = '';
    } catch {
      result.textContent = '—';
      status.textContent = L('invalid');
    }
  }

  function options(): void {
    const ids = unitIds(kind.value as UnitKind);
    // On first build the selects are still empty, so use the remembered units.
    const oldFrom = from.value || ctx.memo.from || '';
    const oldTo = to.value || ctx.memo.to || '';
    from.replaceChildren(...ids.map((id) => h('option', { value: id }, LABEL[id] ?? id)));
    to.replaceChildren(...ids.map((id) => h('option', { value: id }, LABEL[id] ?? id)));
    from.value = ids.includes(oldFrom) ? oldFrom : ids[0]!;
    to.value = ids.includes(oldTo) ? oldTo : ids[Math.min(1, ids.length - 1)]!;
    ctx.memo.from = from.value;
    ctx.memo.to = to.value;
    update();
  }

  kind.addEventListener('change', options);
  for (const control of [value, from, to]) {
    control.addEventListener('input', update);
    control.addEventListener('change', update);
  }

  const swap = h(
    'button',
    { type: 'button', class: 'btn sc-swap', id: 'unit-swap' },
    icon('swap', 18),
    L('swap'),
  );
  swap.addEventListener('click', () => {
    [from.value, to.value] = [to.value, from.value];
    ctx.memo.from = from.value;
    ctx.memo.to = to.value;
    update();
  });

  const copy = h(
    'button',
    { type: 'button', class: 'btn btn-primary' },
    icon('copy', 18),
    L('copy'),
  );
  copy.addEventListener('click', async () => {
    status.textContent = (await copyText(result.textContent ?? ''))
      ? ctx.t('copied')
      : ctx.t('copyFailed');
  });

  options();
  const layout = h(
    'div',
    { class: 'tool-layout' },
    h(
      'div',
      { class: 'tool-form' },
      h('div', { class: 'field-grid' }, field(L('kind'), kind).el, field(L('value'), value).el),
      h('div', { class: 'field-grid' }, field(L('from'), from).el, field(L('to'), to).el),
      h('div', { class: 'form-actions' }, swap),
    ),
    h(
      'section',
      { class: 'result' },
      h('h2', { class: 'result-title' }, L('result')),
      h(
        'dl',
        { class: 'result-list' },
        h(
          'div',
          { class: 'result-row result-row-primary' },
          h('dt', {}, L('result')),
          h('dd', {}, result),
        ),
      ),
      rate,
      h('div', { class: 'form-actions' }, copy),
      status,
    ),
  );

  return showcase(ctx, layout, {
    id: 'unit-converter',
    category: 'general',
    form: { icon: 'ruler', title: L('formTitle'), intro: L('formIntro') },
    result: { icon: 'swap', title: L('resultTitle') },
    features: [
      ['grid', 'blue', L('f1Title'), L('f1')],
      ['ruler', 'violet', L('f2Title'), L('f2')],
      ['swap', 'amber', L('f3Title'), L('f3')],
      ['bolt', 'green', L('f4Title'), L('f4')],
    ],
    how: { title: L('howTitle'), paragraphs: [L('how1'), L('how2'), L('how3')] },
    uses: { title: L('usesTitle'), items: [L('use1'), L('use2'), L('use3'), L('use4')] },
    examples: {
      title: L('examplesTitle'),
      intro: L('examplesIntro'),
      items: [
        {
          badge: '📏',
          title: L('ex1'),
          sub: L('ex1Sub'),
          values: {
            'unit-kind': 'length',
            'unit-from': 'ft',
            'unit-to': 'cm',
            'unit-value': '5.5',
          },
        },
        {
          badge: '⚖️',
          title: L('ex2'),
          sub: L('ex2Sub'),
          values: { 'unit-kind': 'weight', 'unit-from': 'kg', 'unit-to': 'lb', 'unit-value': '70' },
        },
        {
          badge: '🌡️',
          title: L('ex3'),
          sub: L('ex3Sub'),
          values: {
            'unit-kind': 'temperature',
            'unit-from': 'f',
            'unit-to': 'c',
            'unit-value': '101',
          },
        },
        {
          badge: '💽',
          title: L('ex4'),
          sub: L('ex4Sub'),
          values: { 'unit-kind': 'data', 'unit-from': 'TB', 'unit-to': 'GiB', 'unit-value': '1' },
        },
      ],
    },
    related: { title: L('relatedTitle'), intro: L('relatedIntro') },
  });
};

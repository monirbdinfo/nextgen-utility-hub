import { countDigits, toBanglaDigits, toEnglishDigits } from '../../calc/digits';
import { defineStrings } from '../../i18n';
import { h } from '../../lib/dom';
import { icon } from '../icons';
import { bindMemo, copyText, field, notes, type ToolView } from './kit';
import { showcase } from './showcase';

const S = defineStrings({
  en: {
    input: 'Text or numbers',
    inputHint:
      'Paste any text. Only the digits change; letters, punctuation and spacing stay exactly as they are.',
    direction: 'Convert to',
    toEnglish: 'English digits (0–9)',
    toBangla: 'Bangla digits (০–৯)',
    output: 'Converted text',
    changed: '{n} digits converted.',
    unchanged: 'No digits to convert.',
    swap: 'Use output as input',
    n1: 'Only the ten digits are replaced: ০১২৩৪৫৬৭৮৯ ⇄ 0123456789. Everything else, including Bangla letters, punctuation, line breaks and other scripts, is kept as is.',
    n2: 'The conversion happens as you type, entirely in your browser.',
    formTitle: 'Your text',
    formIntro: 'Paste any text and choose which digits you want. Only the digits change.',
    resultTitle: 'Result',
    f1Title: 'Digits only',
    f1: 'Letters, punctuation and spacing stay exactly as they are.',
    f2Title: 'Both directions',
    f2: '০–৯ to 0–9 or 0–9 to ০–৯, and swap with one click.',
    f3Title: 'Live',
    f3: 'The output updates as you type or paste.',
    f4Title: 'Private',
    f4: 'Your text never leaves the browser.',
    use1: 'Phone numbers and NID numbers for online forms',
    use2: 'Prices and amounts in Bangla posts and notices',
    use3: 'Dates and roll numbers in documents',
    use4: 'Cleaning up mixed digits before searching',
    examplesIntro: 'Each example fills in some text and the direction.',
    ex1: 'Phone number',
    ex1Sub: '+৮৮০ ১৭১২-৩৪৫৬৭৮ → English',
    ex2: 'A price notice',
    ex2Sub: 'Rice Tk 75/kg → Bangla',
    ex3: 'A date',
    ex3Sub: '১৬/১২/১৯৭১ → English',
    ex4: 'Exam result',
    ex4Sub: 'Roll 102345, GPA 5.00 → Bangla',
    howTitle: 'How is this calculated?',
    usesTitle: 'Common uses',
    examplesTitle: 'Try an example',
    relatedTitle: 'Related tools',
    relatedIntro: 'More tools in the Bangla Number & Text Toolkit.',
  },
  bn: {
    input: 'লেখা বা সংখ্যা',
    inputHint:
      'যেকোনো লেখা পেস্ট করুন। শুধু অঙ্ক বদলাবে; অক্ষর, যতিচিহ্ন ও ফাঁকা জায়গা হুবহু থাকবে।',
    direction: 'যে অঙ্কে রূপান্তর',
    toEnglish: 'ইংরেজি অঙ্ক (0–9)',
    toBangla: 'বাংলা অঙ্ক (০–৯)',
    output: 'রূপান্তরিত লেখা',
    changed: '{n}টি অঙ্ক রূপান্তর হয়েছে।',
    unchanged: 'রূপান্তরের মতো কোনো অঙ্ক নেই।',
    swap: 'ফলাফলকে ইনপুট হিসেবে ব্যবহার করুন',
    n1: 'শুধু দশটি অঙ্ক বদলানো হয়: ০১২৩৪৫৬৭৮৯ ⇄ 0123456789। বাংলা অক্ষর, যতিচিহ্ন, লাইন ব্রেক ও অন্যান্য লিপি অপরিবর্তিত থাকে।',
    n2: 'লেখার সঙ্গে সঙ্গেই রূপান্তর হয়, সম্পূর্ণ আপনার ব্রাউজারে।',
    formTitle: 'আপনার লেখা',
    formIntro: 'যেকোনো লেখা পেস্ট করে কোন অঙ্ক চান তা বাছাই করুন। শুধু অঙ্ক বদলাবে।',
    resultTitle: 'ফলাফল',
    f1Title: 'শুধু অঙ্ক',
    f1: 'অক্ষর, যতিচিহ্ন ও ফাঁকা জায়গা হুবহু থাকে।',
    f2Title: 'দুই দিকেই',
    f2: '০–৯ থেকে 0–9, বা 0–9 থেকে ০–৯; এক ক্লিকে অদলবদল।',
    f3Title: 'সঙ্গে সঙ্গে',
    f3: 'লেখা বা পেস্ট করার সঙ্গে সঙ্গে ফল দেখায়।',
    f4Title: 'গোপনীয়',
    f4: 'আপনার লেখা ব্রাউজারের বাইরে যায় না।',
    use1: 'অনলাইন ফর্মে ফোন ও এনআইডি নম্বর',
    use2: 'বাংলা পোস্ট ও নোটিশে দাম ও অঙ্ক',
    use3: 'ডকুমেন্টে তারিখ ও রোল নম্বর',
    use4: 'সার্চের আগে মিশ্র অঙ্ক ঠিক করা',
    examplesIntro: 'প্রতিটি উদাহরণ লেখা ও দিক বসিয়ে দেয়।',
    ex1: 'ফোন নম্বর',
    ex1Sub: '+৮৮০ ১৭১২-৩৪৫৬৭৮ → ইংরেজি',
    ex2: 'দামের নোটিশ',
    ex2Sub: 'Rice Tk 75/kg → বাংলা',
    ex3: 'একটি তারিখ',
    ex3Sub: '১৬/১২/১৯৭১ → ইংরেজি',
    ex4: 'পরীক্ষার ফল',
    ex4Sub: 'Roll 102345, GPA 5.00 → বাংলা',
    howTitle: 'কীভাবে হিসাব করা হয়?',
    usesTitle: 'যে কাজে লাগে',
    examplesTitle: 'একটি উদাহরণ দেখুন',
    relatedTitle: 'সম্পর্কিত টুল',
    relatedIntro: 'বাংলা সংখ্যা ও টেক্সট টুলকিটের আরও টুল।',
  },
});

export const digitConverter: ToolView = (ctx) => {
  const L = S(ctx.lang);
  const input = field(
    L('input'),
    h('textarea', { id: 'digits-input', class: 'input textarea', rows: '5', spellcheck: 'false' }),
    {
      hint: L('inputHint'),
    },
  );
  bindMemo(input.control, ctx.memo, 'text');
  const dir = ctx.memo.dir === 'bn' ? 'bn' : 'en';

  const radio = (value: 'en' | 'bn', label: string): HTMLElement => {
    const r = h('input', {
      type: 'radio',
      name: 'digits-dir',
      id: `digits-dir-${value}`,
      value,
      class: 'check-input',
    });
    r.checked = dir === value;
    r.addEventListener('change', () => {
      ctx.memo.dir = value;
      update();
    });
    return h('div', { class: 'check' }, r, h('label', { for: r.id }, label));
  };
  const group = h(
    'fieldset',
    { class: 'radio-group' },
    h('legend', { class: 'field-label' }, L('direction')),
    radio('en', L('toEnglish')),
    radio('bn', L('toBangla')),
  );

  const output = field(
    L('output'),
    h('textarea', {
      id: 'digits-output',
      class: 'input textarea',
      rows: '5',
      readonly: '',
      spellcheck: 'false',
    }),
  );
  const status = h('p', { class: 'copy-status', role: 'status' });
  const info = h('p', { class: 'field-hint', id: 'digits-info' });

  function update(): void {
    const text = input.control.value;
    const toBn = (ctx.memo.dir ?? 'en') === 'bn';
    output.control.value = toBn ? toBanglaDigits(text) : toEnglishDigits(text);
    const c = countDigits(text);
    const n = toBn ? c.english : c.bangla;
    info.textContent = text ? (n ? L('changed', { n }) : L('unchanged')) : '';
    status.textContent = '';
  }
  input.control.addEventListener('input', update);

  const copyBtn = h(
    'button',
    { type: 'button', class: 'btn btn-primary' },
    icon('copy', 18),
    ctx.t('copyResult'),
  );
  copyBtn.addEventListener('click', async () => {
    if (!output.control.value) return;
    status.textContent = ctx.t((await copyText(output.control.value)) ? 'copied' : 'copyFailed');
  });
  const swapBtn = h('button', { type: 'button', class: 'btn' }, L('swap'));
  swapBtn.addEventListener('click', () => {
    input.control.value = output.control.value;
    ctx.memo.text = input.control.value;
    const other = (ctx.memo.dir ?? 'en') === 'bn' ? 'en' : 'bn';
    ctx.memo.dir = other;
    (group.querySelector<HTMLInputElement>(`#digits-dir-${other}`) as HTMLInputElement).checked =
      true;
    update();
    input.control.focus();
  });
  const resetBtn = h('button', { type: 'button', class: 'btn' }, icon('reset', 18), ctx.t('reset'));
  resetBtn.addEventListener('click', () => {
    input.control.value = '';
    ctx.memo.text = '';
    update();
    input.control.focus();
  });

  update();
  const layout = h(
    'div',
    { class: 'tool-layout' },
    h('div', { class: 'tool-form' }, input.el, group),
    h(
      'section',
      { class: 'result', 'aria-label': ctx.t('result') },
      output.el,
      info,
      h('div', { class: 'form-actions' }, copyBtn, swapBtn, resetBtn),
      status,
    ),
    notes(ctx, [L('n1'), L('n2')]),
  );
  return showcase(ctx, layout, {
    id: 'digit-converter',
    category: 'bangla',
    form: { icon: 'hash', title: L('formTitle'), intro: L('formIntro') },
    result: { icon: 'swap', title: L('resultTitle') },
    features: [
      ['hash', 'violet', L('f1Title'), L('f1')],
      ['swap', 'blue', L('f2Title'), L('f2')],
      ['bolt', 'amber', L('f3Title'), L('f3')],
      ['lock', 'green', L('f4Title'), L('f4')],
    ],
    how: { title: L('howTitle') },
    uses: { title: L('usesTitle'), items: [L('use1'), L('use2'), L('use3'), L('use4')] },
    examples: {
      title: L('examplesTitle'),
      intro: L('examplesIntro'),
      items: [
        {
          badge: '📱',
          title: L('ex1'),
          sub: L('ex1Sub'),
          values: { 'digits-dir-en': '1', 'digits-input': '+৮৮০ ১৭১২-৩৪৫৬৭৮' },
        },
        {
          badge: '🏷️',
          title: L('ex2'),
          sub: L('ex2Sub'),
          values: { 'digits-dir-bn': '1', 'digits-input': 'Rice Tk 75/kg, Oil Tk 190/L' },
        },
        {
          badge: '📅',
          title: L('ex3'),
          sub: L('ex3Sub'),
          values: { 'digits-dir-en': '1', 'digits-input': '১৬/১২/১৯৭১' },
        },
        {
          badge: '🎓',
          title: L('ex4'),
          sub: L('ex4Sub'),
          values: { 'digits-dir-bn': '1', 'digits-input': 'Roll 102345, GPA 5.00' },
        },
      ],
    },
    related: { title: L('relatedTitle'), intro: L('relatedIntro') },
  });
};

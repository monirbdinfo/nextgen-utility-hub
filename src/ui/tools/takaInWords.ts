import { toBanglaDigits } from '../../calc/digits';
import { groupDigits } from '../../calc/format';
import { takaToWords, type EnglishScale } from '../../calc/numberWords';
import { defineStrings } from '../../i18n';
import { h } from '../../lib/dom';
import { wordsStrings } from './wordsShared';
import {
  bindMemo,
  field,
  formActions,
  notes,
  resultPanel,
  select,
  textInput,
  wireForm,
  type ToolView,
} from './kit';
import { showcase } from './showcase';

const S = defineStrings({
  en: {
    amount: 'Amount in Taka',
    amountHint:
      'Up to 2 decimal places for poisha. Bangla or English digits; “৳”, “Tk” and commas are ignored. Example: 1,25,000.50',
    amountOut: 'Amount',
    n1: '1 Taka = 100 Poisha. “.5” means 50 poisha and “.05” means 5 poisha.',
    n2: 'Amounts with more than 2 decimal places are rejected rather than rounded, so the words always match the amount you entered.',
    n3: 'Negative amounts are rejected. Zero is written as “Zero Taka Only” / “শূন্য টাকা মাত্র”.',
    n4: 'Format: “… Taka and … Poisha Only” in English and “… টাকা … পয়সা মাত্র” in Bangla. Always check the words before writing a cheque.',
    formTitle: 'Amount',
    formIntro: 'Type the amount in Taka (and poisha). The words appear in Bangla and English.',
    resultTitle: 'Amount in words',
    f1Title: 'Cheque style',
    f1: '“… Taka and … Poisha Only” and “… টাকা … পয়সা মাত্র”, ready to copy.',
    f2Title: 'Never rounded',
    f2: 'More than two decimals is an error, so the words always match.',
    f3Title: 'Lakh or million',
    f3: 'English words in lakh/crore or in million/billion.',
    f4Title: 'Bangla digits',
    f4: 'Type ১,২৫,০০০ or 1,25,000; “৳” and “Tk” are ignored.',
    use1: 'Writing the amount on a cheque',
    use2: 'Money receipts and vouchers',
    use3: 'Invoices, quotations and tenders',
    use4: 'Checking an amount written by someone else',
    examplesIntro: 'Each example fills in an amount and converts it.',
    ex1: 'With poisha',
    ex1Sub: '৳ 1,25,000.50',
    ex2: 'Monthly rent',
    ex2Sub: '৳ 15,000',
    ex3: 'Ten lakh',
    ex3Sub: '৳ 10,00,000',
    ex4: 'Small amount',
    ex4Sub: '৳ 99.05',
    howTitle: 'How is this calculated?',
    usesTitle: 'Common uses',
    examplesTitle: 'Try an example',
    relatedTitle: 'Related tools',
    relatedIntro: 'More tools in the Bangla Number & Text Toolkit.',
  },
  bn: {
    amount: 'টাকার অঙ্ক',
    amountHint:
      'পয়সার জন্য দশমিকের পরে সর্বোচ্চ ২ অঙ্ক। বাংলা বা ইংরেজি অঙ্ক; “৳”, “Tk” ও কমা উপেক্ষা করা হয়। উদাহরণ: ১,২৫,০০০.৫০',
    amountOut: 'অঙ্ক',
    n1: '১ টাকা = ১০০ পয়সা। “.৫” মানে ৫০ পয়সা এবং “.০৫” মানে ৫ পয়সা।',
    n2: 'দশমিকের পরে ২টির বেশি অঙ্ক থাকলে রাউন্ড না করে বাতিল করা হয়, যাতে কথায় লেখা অঙ্ক সবসময় আপনার দেওয়া অঙ্কের সঙ্গে মেলে।',
    n3: 'ঋণাত্মক অঙ্ক গ্রহণ করা হয় না। শূন্য লেখা হয় “শূন্য টাকা মাত্র” / “Zero Taka Only”।',
    n4: 'ফরম্যাট: বাংলায় “… টাকা … পয়সা মাত্র” এবং ইংরেজিতে “… Taka and … Poisha Only”। চেক লেখার আগে অবশ্যই কথাগুলো মিলিয়ে নিন।',
    formTitle: 'টাকার পরিমাণ',
    formIntro: 'টাকা (ও পয়সা) লিখুন। কথায় বাংলা ও ইংরেজিতে দেখাবে।',
    resultTitle: 'কথায় টাকা',
    f1Title: 'চেকের ধরনে',
    f1: '“… টাকা … পয়সা মাত্র” ও “… Taka and … Poisha Only”, কপির জন্য প্রস্তুত।',
    f2Title: 'কখনো রাউন্ড নয়',
    f2: 'দশমিকের পরে দুইয়ের বেশি অঙ্ক হলে ত্রুটি দেখায়, তাই কথা সবসময় অঙ্কের সঙ্গে মেলে।',
    f3Title: 'লক্ষ বা মিলিয়ন',
    f3: 'ইংরেজিতে লক্ষ/কোটি বা মিলিয়ন/বিলিয়ন।',
    f4Title: 'বাংলা অঙ্ক',
    f4: '১,২৫,০০০ বা 1,25,000 লিখুন; “৳” ও “Tk” উপেক্ষা করা হয়।',
    use1: 'চেকে অঙ্ক কথায় লেখা',
    use2: 'মানি রিসিট ও ভাউচার',
    use3: 'ইনভয়েস, কোটেশন ও টেন্ডার',
    use4: 'অন্যের লেখা অঙ্ক মিলিয়ে দেখা',
    examplesIntro: 'প্রতিটি উদাহরণ একটি অঙ্ক বসিয়ে রূপান্তর করে।',
    ex1: 'পয়সাসহ',
    ex1Sub: '৳ ১,২৫,০০০.৫০',
    ex2: 'মাসিক ভাড়া',
    ex2Sub: '৳ ১৫,০০০',
    ex3: 'দশ লক্ষ',
    ex3Sub: '৳ ১০,০০,০০০',
    ex4: 'ছোট অঙ্ক',
    ex4Sub: '৳ ৯৯.০৫',
    howTitle: 'কীভাবে হিসাব করা হয়?',
    usesTitle: 'যে কাজে লাগে',
    examplesTitle: 'একটি উদাহরণ দেখুন',
    relatedTitle: 'সম্পর্কিত টুল',
    relatedIntro: 'বাংলা সংখ্যা ও টেক্সট টুলকিটের আরও টুল।',
  },
});

export const takaInWords: ToolView = (ctx) => {
  const L = S(ctx.lang);
  const W = wordsStrings(ctx.lang);
  const amount = field(
    L('amount'),
    textInput({ id: 'taka-amount', inputmode: 'decimal', required: '' }),
    {
      hint: L('amountHint'),
      suffix: '৳',
    },
  );
  const scale = field(
    W('englishScale'),
    select(
      [
        ['south-asian', W('southAsian')],
        ['international', W('international')],
      ],
      { id: 'taka-scale' },
    ),
  );
  bindMemo(amount.control, ctx.memo, 'amount');
  bindMemo(scale.control, ctx.memo, 'scale', 'south-asian');

  const panel = resultPanel(ctx, ctx.t('calculate'));
  const form = h(
    'form',
    { class: 'tool-form', 'aria-label': ctx.t('calculate') },
    h('div', { class: 'field-grid' }, amount.el, scale.el),
  );
  form.append(
    formActions(ctx, {
      submitLabel: ctx.t('calculate'),
      panel,
      onReset() {
        amount.control.value = '';
        scale.control.value = 'south-asian';
        Object.assign(ctx.memo, { amount: '', scale: 'south-asian', __done: '' });
        amount.setError(null);
        panel.clear();
        amount.control.focus();
      },
    }),
  );

  wireForm(
    form,
    ctx.memo,
    () => {
      const sc = scale.control.value as EnglishScale;
      const en = takaToWords(amount.control.value, 'en', sc);
      const bn = takaToWords(amount.control.value, 'bn');
      if (!en.ok)
        return [[amount, W(en.error === 'too-many-decimals' ? 'taka-decimals' : en.error)]];
      if (!bn.ok)
        return [[amount, W(bn.error === 'too-many-decimals' ? 'taka-decimals' : bn.error)]];
      const fixed = `${groupDigits(en.value.taka)}.${String(en.value.poisha).padStart(2, '0')}`;
      panel.show([
        { label: W('english'), value: en.value.words, primary: true, lang: 'en', copy: true },
        { label: W('bangla'), value: bn.value.words, primary: true, lang: 'bn', copy: true },
        {
          label: L('amountOut'),
          value: `৳ ${ctx.lang === 'bn' ? toBanglaDigits(fixed) : fixed}`,
          copy: true,
        },
      ]);
      return null;
    },
    [amount, scale],
  );

  const layout = h(
    'div',
    { class: 'tool-layout' },
    form,
    panel.el,
    notes(ctx, [L('n1'), L('n2'), L('n3'), L('n4')]),
  );
  return showcase(ctx, layout, {
    id: 'taka-in-words',
    category: 'bangla',
    form: { icon: 'banknote', title: L('formTitle'), intro: L('formIntro') },
    result: { icon: 'words', title: L('resultTitle') },
    features: [
      ['banknote', 'green', L('f1Title'), L('f1')],
      ['check', 'blue', L('f2Title'), L('f2')],
      ['words', 'violet', L('f3Title'), L('f3')],
      ['bangla', 'amber', L('f4Title'), L('f4')],
    ],
    how: { title: L('howTitle') },
    uses: { title: L('usesTitle'), items: [L('use1'), L('use2'), L('use3'), L('use4')] },
    examples: {
      title: L('examplesTitle'),
      intro: L('examplesIntro'),
      items: [
        { badge: '🧾', title: L('ex1'), sub: L('ex1Sub'), values: { 'taka-amount': '125000.50' } },
        { badge: '🏠', title: L('ex2'), sub: L('ex2Sub'), values: { 'taka-amount': '15000' } },
        { badge: '💰', title: L('ex3'), sub: L('ex3Sub'), values: { 'taka-amount': '1000000' } },
        { badge: '🪙', title: L('ex4'), sub: L('ex4Sub'), values: { 'taka-amount': '99.05' } },
      ],
    },
    related: { title: L('relatedTitle'), intro: L('relatedIntro') },
  });
};

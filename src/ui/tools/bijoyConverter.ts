import { bijoyToUnicode, looksLikeBijoy, unicodeToBijoy } from '../../calc/bijoy';
import { defineStrings } from '../../i18n';
import { h } from '../../lib/dom';
import { icon } from '../icons';
import { bindMemo, copyText, field, notes, type ToolView } from './kit';
import { showcase } from './showcase';

type Dir = 'to-unicode' | 'to-bijoy';

const S = defineStrings({
  en: {
    direction: 'Convert',
    toUnicode: 'Bijoy → Unicode',
    toBijoy: 'Unicode → Bijoy',
    inputBijoy: 'Bijoy text (SutonnyMJ)',
    inputUnicode: 'Unicode Bangla text',
    inputHintBijoy:
      'Paste text typed with Bijoy, e.g. copied from a Word file in SutonnyMJ. Example: Avgvi †mvbvi evsjv',
    inputHintUnicode: 'Paste or type Bangla in Unicode, e.g. আমার সোনার বাংলা',
    outputUnicode: 'Unicode text',
    outputBijoy: 'Bijoy text',
    outputHintBijoy:
      'This looks like Latin symbols here. Paste it into a document and set the font to SutonnyMJ (or another Bijoy font) to see Bangla.',
    seemsUnicode: 'This already looks like Unicode Bangla. Choose “Unicode → Bijoy” to convert it.',
    seemsBijoy: 'This looks like Bijoy text. Choose “Bijoy → Unicode” to convert it.',
    swap: 'Use output as input',
    n1: 'Bijoy text is made for ASCII fonts such as SutonnyMJ: the letters only look like Bangla in those fonts. Unicode text works everywhere: on the web, in search, in email and on phones.',
    n2: 'The converter moves vowel signs (ি ে ৈ ো ৌ) and the reph (র্) to the right place and turns Bijoy conjunct codes into real Unicode conjuncts, and the other way round.',
    n3: 'It follows the common SutonnyMJ (Bijoy) layout. Characters it does not know are kept as they are, so check rare conjuncts. Conjuncts that have no Bijoy form are written with a visible hasanta (্).',
    n4: 'English words in Unicode → Bijoy output will not read correctly in a Bijoy font; set them in an English font afterwards. Everything runs in your browser; the text is never sent anywhere.',
    formTitle: 'Text to convert',
    formIntro: 'Choose the direction, then paste or type the text. It converts as you type.',
    resultTitle: 'Converted text',
    f1Title: 'Both directions',
    f1: 'Bijoy to Unicode for the web, Unicode to Bijoy for SutonnyMJ files.',
    f2Title: 'Right order',
    f2: 'Vowel signs and reph are moved to where each system expects them.',
    f3Title: 'Conjuncts',
    f3: 'Bijoy conjunct codes become real Unicode conjuncts, and back.',
    f4Title: 'Private',
    f4: 'Nothing is uploaded; conversion happens in your browser.',
    use1: 'Old Word files in SutonnyMJ to Unicode for the web',
    use2: 'Unicode text into a Bijoy layout for printing presses',
    use3: 'Making Bangla searchable in email and on social media',
    use4: 'Fixing text that shows as Latin symbols',
    examplesIntro: 'Each example fills in text and the direction.',
    ex1: 'A song line',
    ex1Sub: 'Avgvi †mvbvi evsjv → Unicode',
    ex2: 'A heading',
    ex2Sub: 'MYcÖRvZš¿x evsjv‡`k miKvi → Unicode',
    ex3: 'To Bijoy',
    ex3Sub: 'আমার সোনার বাংলা → Bijoy',
    ex4: 'Conjuncts to Bijoy',
    ex4Sub: 'বিজ্ঞান ও প্রযুক্তি → Bijoy',
    howTitle: 'How is this calculated?',
    usesTitle: 'Common uses',
    examplesTitle: 'Try an example',
    relatedTitle: 'Related tools',
    relatedIntro: 'More tools in the Bangla Number & Text Toolkit.',
  },
  bn: {
    direction: 'রূপান্তর',
    toUnicode: 'বিজয় → ইউনিকোড',
    toBijoy: 'ইউনিকোড → বিজয়',
    inputBijoy: 'বিজয় লেখা (SutonnyMJ)',
    inputUnicode: 'ইউনিকোড বাংলা লেখা',
    inputHintBijoy:
      'বিজয়ে লেখা টেক্সট পেস্ট করুন, যেমন SutonnyMJ ফন্টের Word ফাইল থেকে কপি করা। উদাহরণ: Avgvi †mvbvi evsjv',
    inputHintUnicode: 'ইউনিকোডে বাংলা লিখুন বা পেস্ট করুন, যেমন আমার সোনার বাংলা',
    outputUnicode: 'ইউনিকোড লেখা',
    outputBijoy: 'বিজয় লেখা',
    outputHintBijoy:
      'এখানে এটি ইংরেজি চিহ্নের মতো দেখায়। কোনো ডকুমেন্টে পেস্ট করে ফন্ট SutonnyMJ (বা অন্য বিজয় ফন্ট) করলে বাংলা দেখাবে।',
    seemsUnicode:
      'এটি ইতিমধ্যে ইউনিকোড বাংলা মনে হচ্ছে। রূপান্তরের জন্য “ইউনিকোড → বিজয়” বেছে নিন।',
    seemsBijoy: 'এটি বিজয় লেখা মনে হচ্ছে। রূপান্তরের জন্য “বিজয় → ইউনিকোড” বেছে নিন।',
    swap: 'ফলাফলকে ইনপুট হিসেবে ব্যবহার করুন',
    n1: 'বিজয় লেখা SutonnyMJ-এর মতো ASCII ফন্টের জন্য তৈরি: শুধু সেই ফন্টেই অক্ষরগুলো বাংলা দেখায়। ইউনিকোড লেখা সব জায়গায় চলে: ওয়েবে, সার্চে, ইমেইলে ও মোবাইলে।',
    n2: 'কনভার্টার কার-চিহ্ন (ি ে ৈ ো ৌ) ও রেফ (র্) সঠিক জায়গায় সরায় এবং বিজয়ের যুক্তাক্ষর কোডকে আসল ইউনিকোড যুক্তাক্ষরে বদলায়, উল্টো দিকেও।',
    n3: 'এটি প্রচলিত SutonnyMJ (বিজয়) লেআউট অনুসরণ করে। অচেনা অক্ষর যেমন আছে তেমনই থাকে, তাই বিরল যুক্তাক্ষর মিলিয়ে নিন। যে যুক্তাক্ষরের বিজয় রূপ নেই, তা দৃশ্যমান হসন্ত (্) দিয়ে লেখা হয়।',
    n4: 'ইউনিকোড → বিজয় ফলাফলে ইংরেজি শব্দ বিজয় ফন্টে ঠিকমতো পড়া যাবে না; পরে সেগুলো ইংরেজি ফন্টে দিন। সব কাজ আপনার ব্রাউজারেই হয়; লেখা কোথাও পাঠানো হয় না।',
    formTitle: 'যে লেখা রূপান্তর করবেন',
    formIntro: 'দিক বাছাই করে লেখা পেস্ট করুন বা লিখুন। লেখার সঙ্গে সঙ্গে রূপান্তর হয়।',
    resultTitle: 'রূপান্তরিত লেখা',
    f1Title: 'দুই দিকেই',
    f1: 'ওয়েবের জন্য বিজয় থেকে ইউনিকোড, SutonnyMJ ফাইলের জন্য ইউনিকোড থেকে বিজয়।',
    f2Title: 'সঠিক ক্রম',
    f2: 'কার-চিহ্ন ও রেফ প্রতিটি পদ্ধতির নিয়মমতো জায়গায় বসে।',
    f3Title: 'যুক্তাক্ষর',
    f3: 'বিজয়ের যুক্তাক্ষর কোড আসল ইউনিকোড যুক্তাক্ষরে বদলায়, উল্টোটাও।',
    f4Title: 'গোপনীয়',
    f4: 'কিছু আপলোড হয় না; রূপান্তর হয় আপনার ব্রাউজারে।',
    use1: 'SutonnyMJ-এর পুরোনো Word ফাইল ওয়েবের জন্য ইউনিকোডে',
    use2: 'ছাপাখানার জন্য ইউনিকোড লেখা বিজয়ে',
    use3: 'ইমেইল ও সোশ্যাল মিডিয়ায় বাংলা খুঁজে পাওয়ার যোগ্য করা',
    use4: 'ইংরেজি চিহ্নের মতো দেখানো লেখা ঠিক করা',
    examplesIntro: 'প্রতিটি উদাহরণ লেখা ও দিক বসিয়ে দেয়।',
    ex1: 'গানের লাইন',
    ex1Sub: 'Avgvi †mvbvi evsjv → ইউনিকোড',
    ex2: 'একটি শিরোনাম',
    ex2Sub: 'MYcÖRvZš¿x evsjv‡`k miKvi → ইউনিকোড',
    ex3: 'বিজয়ে',
    ex3Sub: 'আমার সোনার বাংলা → বিজয়',
    ex4: 'যুক্তাক্ষর বিজয়ে',
    ex4Sub: 'বিজ্ঞান ও প্রযুক্তি → বিজয়',
    howTitle: 'কীভাবে হিসাব করা হয়?',
    usesTitle: 'যে কাজে লাগে',
    examplesTitle: 'একটি উদাহরণ দেখুন',
    relatedTitle: 'সম্পর্কিত টুল',
    relatedIntro: 'বাংলা সংখ্যা ও টেক্সট টুলকিটের আরও টুল।',
  },
});

export const bijoyConverter: ToolView = (ctx) => {
  const L = S(ctx.lang);
  const dirOf = (): Dir => (ctx.memo.dir === 'to-bijoy' ? 'to-bijoy' : 'to-unicode');

  const input = field(
    L(dirOf() === 'to-bijoy' ? 'inputUnicode' : 'inputBijoy'),
    h('textarea', {
      id: 'bijoy-input',
      class: 'input textarea',
      rows: '7',
      spellcheck: 'false',
      autocapitalize: 'off',
      autocomplete: 'off',
    }),
    { hint: L(dirOf() === 'to-bijoy' ? 'inputHintUnicode' : 'inputHintBijoy') },
  );
  bindMemo(input.control, ctx.memo, 'text');
  const inputLabel = input.el.querySelector('label') as HTMLLabelElement;
  const inputHint = input.el.querySelector('.field-hint') as HTMLElement | null;

  const radio = (value: Dir, label: string): HTMLElement => {
    const r = h('input', {
      type: 'radio',
      name: 'bijoy-dir',
      id: `bijoy-dir-${value}`,
      value,
      class: 'check-input',
    });
    r.checked = dirOf() === value;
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
    radio('to-unicode', L('toUnicode')),
    radio('to-bijoy', L('toBijoy')),
  );

  const output = field(
    L(dirOf() === 'to-bijoy' ? 'outputBijoy' : 'outputUnicode'),
    h('textarea', {
      id: 'bijoy-output',
      class: 'input textarea',
      rows: '7',
      readonly: '',
      spellcheck: 'false',
    }),
  );
  const outputLabel = output.el.querySelector('label') as HTMLLabelElement;
  const info = h('p', { class: 'field-hint', id: 'bijoy-info' });
  const status = h('p', { class: 'copy-status', role: 'status' });

  function update(): void {
    const dir = dirOf();
    const text = input.control.value;
    inputLabel.textContent = L(dir === 'to-bijoy' ? 'inputUnicode' : 'inputBijoy');
    if (inputHint)
      inputHint.textContent = L(dir === 'to-bijoy' ? 'inputHintUnicode' : 'inputHintBijoy');
    outputLabel.textContent = L(dir === 'to-bijoy' ? 'outputBijoy' : 'outputUnicode');
    output.control.value = dir === 'to-bijoy' ? unicodeToBijoy(text) : bijoyToUnicode(text);
    output.control.lang = dir === 'to-bijoy' ? 'en' : 'bn';
    // Point out a likely wrong direction, without changing anything by itself.
    const hasUnicode = /[\u0980-\u09ff]/.test(text);
    info.textContent =
      dir === 'to-unicode' && hasUnicode
        ? L('seemsUnicode')
        : dir === 'to-bijoy' && !hasUnicode && looksLikeBijoy(text)
          ? L('seemsBijoy')
          : dir === 'to-bijoy' && text
            ? L('outputHintBijoy')
            : '';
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
  const swapBtn = h('button', { type: 'button', class: 'btn' }, icon('swap', 18), L('swap'));
  swapBtn.addEventListener('click', () => {
    input.control.value = output.control.value;
    ctx.memo.text = input.control.value;
    const other: Dir = dirOf() === 'to-bijoy' ? 'to-unicode' : 'to-bijoy';
    ctx.memo.dir = other;
    (group.querySelector<HTMLInputElement>(`#bijoy-dir-${other}`) as HTMLInputElement).checked =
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
    h('div', { class: 'tool-form' }, group, input.el),
    h(
      'section',
      { class: 'result', 'aria-label': ctx.t('result') },
      output.el,
      info,
      h('div', { class: 'form-actions' }, copyBtn, swapBtn, resetBtn),
      status,
    ),
    notes(ctx, [L('n1'), L('n2'), L('n3'), L('n4')]),
  );
  return showcase(ctx, layout, {
    id: 'bijoy-unicode-converter',
    category: 'bangla',
    form: { icon: 'convert', title: L('formTitle'), intro: L('formIntro') },
    result: { icon: 'check', title: L('resultTitle') },
    features: [
      ['convert', 'violet', L('f1Title'), L('f1')],
      ['swap', 'blue', L('f2Title'), L('f2')],
      ['layers', 'amber', L('f3Title'), L('f3')],
      ['lock', 'green', L('f4Title'), L('f4')],
    ],
    how: { title: L('howTitle') },
    uses: { title: L('usesTitle'), items: [L('use1'), L('use2'), L('use3'), L('use4')] },
    examples: {
      title: L('examplesTitle'),
      intro: L('examplesIntro'),
      items: [
        {
          badge: '🎵',
          title: L('ex1'),
          sub: L('ex1Sub'),
          values: { 'bijoy-dir-to-unicode': '1', 'bijoy-input': 'Avgvi †mvbvi evsjv' },
        },
        {
          badge: '🏛️',
          title: L('ex2'),
          sub: L('ex2Sub'),
          values: { 'bijoy-dir-to-unicode': '1', 'bijoy-input': 'MYcÖRvZš¿x evsjv‡`k miKvi' },
        },
        {
          badge: '🔤',
          title: L('ex3'),
          sub: L('ex3Sub'),
          values: { 'bijoy-dir-to-bijoy': '1', 'bijoy-input': 'আমার সোনার বাংলা' },
        },
        {
          badge: '🔬',
          title: L('ex4'),
          sub: L('ex4Sub'),
          values: { 'bijoy-dir-to-bijoy': '1', 'bijoy-input': 'বিজ্ঞান ও প্রযুক্তি' },
        },
      ],
    },
    related: { title: L('relatedTitle'), intro: L('relatedIntro') },
  });
};

import { toBanglaDigits } from '../../calc/digits';
import { h } from '../../lib/dom';
import { icon } from '../icons';
import {
  bindMemo,
  copyText,
  field,
  select,
  textInput,
  type ToolContext,
  type ToolView,
} from './kit';
import { scTile, showcase, type ShowcaseExample } from './showcase';

/**
 * Job Application Toolkit: CV and cover-letter drafts (plain text, printable) and an
 * application checklist. Everything stays in memory for this page session.
 */

const tr = (ctx: ToolContext, en: string, bn: string): string => (ctx.lang === 'bn' ? bn : en);
const val = (ctx: ToolContext, key: string): string => (ctx.memo[key] ?? '').trim();

const area = (id: string, placeholder: string, rows = 3): HTMLTextAreaElement =>
  h('textarea', {
    id,
    class: 'input textarea',
    placeholder,
    rows: String(rows),
    spellcheck: 'true',
  });

const button = (
  label: string,
  fn: () => void,
  name?: Parameters<typeof icon>[0],
): HTMLButtonElement => {
  const b = h('button', { type: 'button', class: 'btn' }, name ? icon(name, 18) : null, label);
  b.addEventListener('click', fn);
  return b;
};

/**
 * Prints only `target` (the CV, the letter or the checklist), not the whole page. A copy is put
 * in its own element directly under <body>, which the print style sheet shows on its own, and
 * removed once the print dialog has closed. (Copies keep form state such as ticked boxes.)
 */
function printOnly(target: HTMLElement): void {
  document.getElementById('print-root')?.remove();
  const copy = target.cloneNode(true) as HTMLElement;
  for (const el of copy.querySelectorAll('[id]')) el.removeAttribute('id');
  copy.removeAttribute('id');
  const holder = h('div', { id: 'print-root', 'aria-hidden': 'true' }, copy);
  document.body.append(holder);
  document.body.dataset.print = 'doc';
  const done = (): void => {
    holder.remove();
    delete document.body.dataset.print;
  };
  window.addEventListener('afterprint', done, { once: true });
  window.print();
}

/** Shared section texts for the three pages. */
const common = (ctx: ToolContext) => ({
  how: tr(ctx, 'How does it work?', 'কীভাবে কাজ করে?'),
  uses: tr(ctx, 'Common uses', 'যে কাজে লাগে'),
  examples: tr(ctx, 'Try an example', 'একটি উদাহরণ দেখুন'),
  related: tr(ctx, 'Related tools', 'সম্পর্কিত টুল'),
  relatedIntro: tr(
    ctx,
    'More tools in the Job Application Toolkit.',
    'চাকরির আবেদন টুলকিটের আরও টুল।',
  ),
});

interface DocField {
  key: string;
  label: string;
  control: HTMLInputElement | HTMLTextAreaElement;
  wide?: boolean;
}

interface DocToolOptions {
  id: 'cv-templates' | 'cover-letter-templates';
  styleKey: string;
  styleLabel: string;
  styles: Array<[string, string]>;
  fields: DocField[];
  nameKey: string;
  build(style: string): string;
  generateLabel: string;
  previewTitle: string;
  emptyText: string;
  doneText: string;
  copyLabel: string;
  copiedText: string;
  page: {
    formTitle: string;
    formIntro: string;
    features: Array<
      [Parameters<typeof icon>[0], 'blue' | 'green' | 'amber' | 'violet', string, string]
    >;
    how: string[];
    uses: string[];
    examplesIntro: string;
    examples: ShowcaseExample[];
  };
}

/** A form that drafts a plain-text document, with a preview you can copy or print. */
function documentTool(ctx: ToolContext, o: DocToolOptions): HTMLElement {
  const C = common(ctx);
  const style = select(o.styles, { id: o.styleKey });
  bindMemo(style, ctx.memo, o.styleKey, o.styles[0]![0]);

  const short = o.fields.filter((f) => !f.wide);
  const long = o.fields.filter((f) => f.wide);
  const fieldEls = new Map<string, ReturnType<typeof field>>();
  for (const f of o.fields) {
    bindMemo(f.control, ctx.memo, f.key);
    fieldEls.set(f.key, field(f.label, f.control));
  }

  const output = h('pre', { class: 'document-preview-body', 'aria-live': 'polite' });
  const empty = h('p', { class: 'result-empty' }, o.emptyText);
  const status = h('p', { class: 'copy-status', role: 'status' });

  const render = (): boolean => {
    const nameField = fieldEls.get(o.nameKey)!;
    if (!val(ctx, o.nameKey)) {
      nameField.setError(tr(ctx, 'Enter your name first.', 'আগে আপনার নাম লিখুন।'));
      return false;
    }
    nameField.setError(null);
    output.textContent = o.build(style.value);
    output.hidden = false;
    empty.hidden = true;
    return true;
  };

  // novalidate: the page shows its own message (in the page language) for a missing name.
  const form = h(
    'form',
    { class: 'tool-form', novalidate: '' },
    h(
      'div',
      { class: 'field-grid' },
      field(o.styleLabel, style).el,
      ...short.map((f) => fieldEls.get(f.key)!.el),
    ),
    ...long.map((f) => fieldEls.get(f.key)!.el),
    h(
      'div',
      { class: 'form-actions' },
      h('button', { type: 'submit', class: 'btn btn-primary' }, o.generateLabel),
      button(
        tr(ctx, 'Reset', 'রিসেট'),
        () => {
          for (const f of o.fields) {
            f.control.value = '';
            ctx.memo[f.key] = '';
          }
          fieldEls.get(o.nameKey)!.setError(null);
          output.textContent = '';
          output.hidden = true;
          empty.hidden = false;
          status.textContent = '';
          o.fields[0]!.control.focus();
        },
        'reset',
      ),
    ),
  );
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (render()) status.textContent = o.doneText;
    else fieldEls.get(o.nameKey)!.control.focus();
  });
  // A new style re-renders a preview that is already shown.
  style.addEventListener('change', () => {
    if (!output.hidden) render();
  });

  const preview = h(
    'section',
    { class: 'result document-preview' },
    h('h2', { class: 'result-title' }, o.previewTitle),
    empty,
    output,
    h(
      'div',
      { class: 'form-actions' },
      button(
        o.copyLabel,
        () => {
          if (!render()) return;
          void copyText(output.textContent ?? '').then((ok) => {
            status.textContent = ok
              ? o.copiedText
              : tr(ctx, 'Copy unavailable.', 'কপি করা যায়নি।');
          });
        },
        'copy',
      ),
      button(
        tr(ctx, 'Print / Save PDF', 'প্রিন্ট / PDF সংরক্ষণ'),
        () => {
          if (render()) printOnly(output);
        },
        'download',
      ),
    ),
    status,
  );

  // After a language switch the remembered details are shown again straight away.
  output.hidden = true;
  if (val(ctx, o.nameKey)) render();

  const layout = h('div', { class: 'tool-layout job-tool' }, form, preview);
  return showcase(ctx, layout, {
    id: o.id,
    category: 'jobs',
    form: { icon: 'pen', title: o.page.formTitle, intro: o.page.formIntro },
    result: { icon: 'doc', title: o.previewTitle },
    features: o.page.features,
    how: { title: C.how, paragraphs: o.page.how },
    uses: { title: C.uses, items: o.page.uses },
    examples: { title: C.examples, intro: o.page.examplesIntro, items: o.page.examples },
    related: { title: C.related, intro: C.relatedIntro },
  });
}

// ---------------------------------------------------------------- CV / Resume

export const cvTemplates: ToolView = (ctx) => {
  const t = (en: string, bn: string): string => tr(ctx, en, bn);
  const headings = {
    summary: t('Professional summary', 'পেশাগত পরিচিতি'),
    experience: t('Work experience', 'কর্ম-অভিজ্ঞতা'),
    education: t('Education', 'শিক্ষাগত যোগ্যতা'),
    skills: t('Skills', 'দক্ষতা'),
  };
  const build = (style: string): string => {
    const get = (k: string): string => val(ctx, `cv-${k}`);
    const sections: Array<[string, string]> = [
      [headings.summary, get('summary')],
      // Entry-level CVs lead with education.
      ...(style === 'graduate'
        ? ([
            [headings.education, get('education')],
            [headings.experience, get('experience')],
          ] as Array<[string, string]>)
        : ([
            [headings.experience, get('experience')],
            [headings.education, get('education')],
          ] as Array<[string, string]>)),
      [
        headings.skills,
        style === 'modern'
          ? get('skills')
              .split(/[,\n]/)
              .map((x) => x.trim())
              .filter(Boolean)
              .join(' · ')
          : get('skills'),
      ],
    ];
    const head =
      style === 'modern'
        ? [[get('name'), get('role')].filter(Boolean).join(' | '), get('contact')]
        : [get('name'), get('role'), get('contact')];
    const body = sections
      .filter(([, text]) => text)
      .map(([title, text]) =>
        style === 'modern'
          ? `${title}\n${'─'.repeat(Math.min(title.length, 40))}\n${text}`
          : `${title.toUpperCase()}\n${text}`,
      );
    return [head.filter(Boolean).join('\n'), ...body].join('\n\n');
  };

  return documentTool(ctx, {
    id: 'cv-templates',
    styleKey: 'cv-template',
    styleLabel: t('Template style', 'টেমপ্লেটের ধরন'),
    styles: [
      ['classic', t('Classic professional', 'ক্লাসিক প্রফেশনাল')],
      ['modern', t('Modern concise', 'আধুনিক সংক্ষিপ্ত')],
      ['graduate', t('Graduate / entry-level', 'নতুন চাকরিপ্রার্থী')],
    ],
    nameKey: 'cv-name',
    fields: [
      {
        key: 'cv-name',
        label: t('Full name *', 'পুরো নাম *'),
        control: textInput({
          id: 'cv-name',
          required: '',
          placeholder: t('Your full name', 'আপনার পুরো নাম'),
          autocomplete: 'name',
        }),
      },
      {
        key: 'cv-contact',
        label: t('Email, phone and city', 'ইমেইল, ফোন ও শহর'),
        control: textInput({ id: 'cv-contact', placeholder: 'email@example.com · +880 · Dhaka' }),
      },
      {
        key: 'cv-role',
        label: t('Target role', 'কাঙ্ক্ষিত পদ'),
        control: textInput({ id: 'cv-role', placeholder: t('Job title', 'পদের নাম') }),
      },
      {
        key: 'cv-summary',
        label: headings.summary,
        wide: true,
        control: area(
          'cv-summary',
          t('A short, truthful summary', 'সংক্ষিপ্ত ও সত্য পেশাগত পরিচিতি'),
        ),
      },
      {
        key: 'cv-experience',
        label: headings.experience,
        wide: true,
        control: area(
          'cv-experience',
          t(
            'Role, employer, dates and achievements; one per line',
            'পদ, প্রতিষ্ঠান, তারিখ ও অর্জন; প্রতি লাইনে একটি',
          ),
          5,
        ),
      },
      {
        key: 'cv-education',
        label: headings.education,
        wide: true,
        control: area(
          'cv-education',
          t(
            'Degree, institution and year; one per line',
            'ডিগ্রি, প্রতিষ্ঠান ও সাল; প্রতি লাইনে একটি',
          ),
        ),
      },
      {
        key: 'cv-skills',
        label: headings.skills,
        wide: true,
        control: area(
          'cv-skills',
          t('Separate skills with commas or new lines', 'কমা বা নতুন লাইনে দক্ষতা লিখুন'),
          2,
        ),
      },
    ],
    build,
    generateLabel: t('Generate CV', 'সিভি তৈরি করুন'),
    previewTitle: t('CV preview', 'সিভি প্রিভিউ'),
    emptyText: t(
      'Fill in your details and press “Generate CV”. The preview appears here.',
      'তথ্য দিয়ে “সিভি তৈরি করুন” চাপুন। প্রিভিউ এখানে দেখাবে।',
    ),
    doneText: t(
      'Preview updated. Check details before applying.',
      'প্রিভিউ তৈরি হয়েছে। আবেদনের আগে তথ্য যাচাই করুন।',
    ),
    copyLabel: t('Copy CV', 'সিভি কপি করুন'),
    copiedText: t('CV copied.', 'সিভি কপি হয়েছে।'),
    page: {
      formTitle: t('Your details', 'আপনার তথ্য'),
      formIntro: t(
        'Write in your own words. Only your name is required.',
        'নিজের ভাষায় লিখুন। শুধু নাম আবশ্যক।',
      ),
      features: [
        [
          'doc',
          'blue',
          t('Three styles', 'তিনটি ধরন'),
          t(
            'Classic, modern or entry-level (education first).',
            'ক্লাসিক, আধুনিক বা নতুনদের জন্য (শিক্ষা আগে)।',
          ),
        ],
        [
          'download',
          'green',
          t('Print or PDF', 'প্রিন্ট বা PDF'),
          t(
            'Only the CV is printed, not the website around it.',
            'শুধু সিভি প্রিন্ট হয়, চারপাশের ওয়েবসাইট নয়।',
          ),
        ],
        [
          'copy',
          'violet',
          t('Copy as text', 'টেক্সট হিসেবে কপি'),
          t(
            'Paste into an online form or a word processor.',
            'অনলাইন ফর্ম বা ওয়ার্ড প্রসেসরে পেস্ট করুন।',
          ),
        ],
        [
          'lock',
          'amber',
          t('Private', 'গোপনীয়'),
          t(
            'Details stay in this browser session; nothing is sent.',
            'তথ্য এই ব্রাউজার সেশনেই থাকে; কিছু পাঠানো হয় না।',
          ),
        ],
      ],
      how: [
        t(
          'The CV is built from what you type, in the order of the chosen style. Empty sections are left out.',
          'আপনার লেখা থেকে, বাছাই করা ধরনের ক্রমে সিভি তৈরি হয়। খালি অংশ বাদ যায়।',
        ),
        t(
          'Classic puts headings in capitals; Modern puts name and role on one line and joins skills; Graduate lists education before experience.',
          'ক্লাসিকে শিরোনাম বড় হাতের অক্ষরে; আধুনিকে নাম ও পদ এক লাইনে, দক্ষতা একসঙ্গে; নতুনদের ধরনে শিক্ষা অভিজ্ঞতার আগে।',
        ),
        t(
          '“Print / Save PDF” opens your browser’s print dialog with only the CV on the page; choose “Save as PDF” there. Bangla text prints correctly this way.',
          '“প্রিন্ট / PDF সংরক্ষণ” ব্রাউজারের প্রিন্ট ডায়ালগ খোলে, পেজে শুধু সিভি থাকে; সেখানে “Save as PDF” বাছাই করুন। এভাবে বাংলা লেখাও ঠিকমতো প্রিন্ট হয়।',
        ),
      ],
      uses: [
        t('A first CV for a job or internship', 'চাকরি বা ইন্টার্নশিপের প্রথম সিভি'),
        t(
          'A plain-text CV for online application forms',
          'অনলাইন আবেদন ফর্মের জন্য সাধারণ টেক্সট সিভি',
        ),
        t('A quick update before an interview', 'ইন্টারভিউয়ের আগে দ্রুত হালনাগাদ'),
        t('A printed copy to carry with you', 'সঙ্গে রাখার জন্য প্রিন্ট করা কপি'),
      ],
      examplesIntro: t(
        'Each example fills in sample details you can then replace.',
        'প্রতিটি উদাহরণ নমুনা তথ্য বসায়, পরে নিজের তথ্য দিন।',
      ),
      examples: [
        {
          badge: '🎓',
          title: t('Fresh graduate', 'সদ্য স্নাতক'),
          sub: t('Entry-level style', 'নতুনদের ধরন'),
          values: {
            'cv-template': 'graduate',
            'cv-name': 'Nusrat Jahan',
            'cv-contact': 'nusrat@example.com · +880 1XXX-XXXXXX · Rajshahi',
            'cv-role': t('Junior Accountant', 'জুনিয়র হিসাবরক্ষক'),
            'cv-summary': t(
              'Commerce graduate with internship experience in bookkeeping.',
              'বুককিপিংয়ে ইন্টার্নশিপের অভিজ্ঞতাসহ বাণিজ্যে স্নাতক।',
            ),
            'cv-experience': t(
              'Intern, ABC Traders, Jan–Jun 2026: kept daily ledgers',
              'ইন্টার্ন, এবিসি ট্রেডার্স, জানু–জুন ২০২৬: দৈনিক খতিয়ান রক্ষণাবেক্ষণ',
            ),
            'cv-education': t(
              'BBA (Accounting), University of Rajshahi, 2025',
              'বিবিএ (হিসাববিজ্ঞান), রাজশাহী বিশ্ববিদ্যালয়, ২০২৫',
            ),
            'cv-skills': 'MS Excel, Tally, Bangla & English typing',
          },
        },
        {
          badge: '💼',
          title: t('Experienced professional', 'অভিজ্ঞ পেশাজীবী'),
          sub: t('Modern style', 'আধুনিক ধরন'),
          values: {
            'cv-template': 'modern',
            'cv-name': 'Tanvir Ahmed',
            'cv-contact': 'tanvir@example.com · +880 1XXX-XXXXXX · Dhaka',
            'cv-role': t('Sales Manager', 'বিক্রয় ব্যবস্থাপক'),
            'cv-summary': t(
              'Eight years in FMCG sales, leading teams of up to 20.',
              'এফএমসিজি বিক্রয়ে আট বছর, সর্বোচ্চ ২০ জনের দল পরিচালনা।',
            ),
            'cv-experience': t(
              'Area Sales Manager, XYZ Foods, 2021–present\nSales Officer, XYZ Foods, 2018–2021',
              'এরিয়া সেলস ম্যানেজার, এক্সওয়াইজেড ফুডস, ২০২১–বর্তমান\nসেলস অফিসার, এক্সওয়াইজেড ফুডস, ২০১৮–২০২১',
            ),
            'cv-education': t('MBA (Marketing), 2018', 'এমবিএ (মার্কেটিং), ২০১৮'),
            'cv-skills': t(
              'Team leadership, Distribution, Negotiation',
              'দল পরিচালনা, ডিস্ট্রিবিউশন, দর-কষাকষি',
            ),
          },
        },
      ],
    },
  });
};

// ---------------------------------------------------------------- Cover letter

export const coverLetterTemplates: ToolView = (ctx) => {
  const t = (en: string, bn: string): string => tr(ctx, en, bn);
  const build = (style: string): string => {
    const get = (k: string): string => val(ctx, `letter-${k}`);
    const name = get('name');
    const company = get('company') || t('Hiring Manager', 'নিয়োগ ব্যবস্থাপক');
    // "the position of Sales Officer" / "Sales Officer পদে"; without a title, the advertised one.
    const role = get('role');
    const post = role
      ? t(`the position of ${role}`, `${role} পদে`)
      : t('the advertised position', 'বিজ্ঞাপিত পদে');
    // The opening line depends on the chosen style.
    const opening =
      style === 'graduate'
        ? t(
            `As a recent graduate, I am applying for ${post}.`,
            `সদ্য স্নাতক হিসেবে আমি ${post} আবেদন করছি।`,
          )
        : style === 'career'
          ? t(
              `I am applying for ${post}, bringing experience from a different field.`,
              `ভিন্ন ক্ষেত্রের অভিজ্ঞতা নিয়ে আমি ${post} আবেদন করছি।`,
            )
          : t(`I am writing to apply for ${post}.`, `আমি ${post} আবেদন করছি।`);
    const motivation =
      get('motivation') ||
      t(
        'I am interested in this opportunity and would welcome the chance to contribute to your team.',
        'আমি এই সুযোগে আগ্রহী এবং আপনার দলে অবদান রাখতে আগ্রহী।',
      );
    const closing =
      get('closing') ||
      t(
        'I would welcome an opportunity to discuss my suitability. Thank you for your consideration.',
        'আমার যোগ্যতা নিয়ে আলোচনার সুযোগ পেলে কৃতজ্ঞ থাকব। বিবেচনার জন্য ধন্যবাদ।',
      );
    return [
      [name, get('contact')].filter(Boolean).join('\n'),
      `${t('Dear', 'প্রিয়')} ${company},`,
      opening,
      motivation,
      get('skills'),
      closing,
      `${t('Sincerely,', 'বিনীত,')}\n${name}`,
    ]
      .filter(Boolean)
      .join('\n\n');
  };

  return documentTool(ctx, {
    id: 'cover-letter-templates',
    styleKey: 'letter-template',
    styleLabel: t('Letter style', 'চিঠির ধরন'),
    styles: [
      ['professional', t('Professional', 'পেশাদার')],
      ['graduate', t('Entry-level', 'নতুন চাকরিপ্রার্থী')],
      ['career', t('Career change', 'ক্যারিয়ার পরিবর্তন')],
    ],
    nameKey: 'letter-name',
    fields: [
      {
        key: 'letter-name',
        label: t('Your full name *', 'আপনার পুরো নাম *'),
        control: textInput({
          id: 'letter-name',
          required: '',
          placeholder: t('Full name', 'পুরো নাম'),
          autocomplete: 'name',
        }),
      },
      {
        key: 'letter-contact',
        label: t('Contact details', 'যোগাযোগের তথ্য'),
        control: textInput({ id: 'letter-contact', placeholder: 'email@example.com · phone' }),
      },
      {
        key: 'letter-company',
        label: t('Company / hiring manager', 'প্রতিষ্ঠান / নিয়োগকর্তা'),
        control: textInput({
          id: 'letter-company',
          placeholder: t('Company name', 'প্রতিষ্ঠানের নাম'),
        }),
      },
      {
        key: 'letter-role',
        label: t('Job title', 'পদের নাম'),
        control: textInput({
          id: 'letter-role',
          placeholder: t('Position applied for', 'যে পদের জন্য আবেদন'),
        }),
      },
      {
        key: 'letter-motivation',
        label: t('Why this role and company?', 'এই পদ ও প্রতিষ্ঠানে আগ্রহের কারণ'),
        wide: true,
        control: area(
          'letter-motivation',
          t('Explain your interest in your own words', 'নিজের ভাষায় আগ্রহের কারণ লিখুন'),
        ),
      },
      {
        key: 'letter-skills',
        label: t('Relevant skills and achievements', 'প্রাসঙ্গিক দক্ষতা ও অর্জন'),
        wide: true,
        control: area(
          'letter-skills',
          t('Use specific, truthful examples', 'নির্দিষ্ট ও সত্য উদাহরণ দিন'),
        ),
      },
      {
        key: 'letter-closing',
        label: t('Closing note (optional)', 'সমাপ্তির বক্তব্য (ঐচ্ছিক)'),
        wide: true,
        control: area(
          'letter-closing',
          t('Availability or a polite closing', 'যোগদানের সময় বা ভদ্র সমাপ্তি'),
          2,
        ),
      },
    ],
    build,
    generateLabel: t('Generate letter', 'চিঠি তৈরি করুন'),
    previewTitle: t('Letter preview', 'চিঠির প্রিভিউ'),
    emptyText: t(
      'Fill in the details and press “Generate letter”. The preview appears here.',
      'তথ্য দিয়ে “চিঠি তৈরি করুন” চাপুন। প্রিভিউ এখানে দেখাবে।',
    ),
    doneText: t(
      'Preview updated. Personalize and proofread before sending.',
      'প্রিভিউ তৈরি হয়েছে। পাঠানোর আগে সম্পাদনা ও প্রুফরিড করুন।',
    ),
    copyLabel: t('Copy letter', 'চিঠি কপি করুন'),
    copiedText: t('Letter copied.', 'চিঠি কপি হয়েছে।'),
    page: {
      formTitle: t('About you and the job', 'আপনি ও চাকরির তথ্য'),
      formIntro: t(
        'Only your name is required. The more specific you are, the better the letter.',
        'শুধু নাম আবশ্যক। যত নির্দিষ্ট লিখবেন, চিঠি তত ভালো হবে।',
      ),
      features: [
        [
          'mail',
          'blue',
          t('Three openings', 'তিন ধরনের শুরু'),
          t(
            'Professional, entry-level or career change.',
            'পেশাদার, নতুনদের জন্য বা ক্যারিয়ার পরিবর্তন।',
          ),
        ],
        [
          'pen',
          'violet',
          t('Your own words', 'নিজের ভাষায়'),
          t(
            'Motivation and achievements come from what you write.',
            'আগ্রহ ও অর্জন আসে আপনার লেখা থেকে।',
          ),
        ],
        [
          'download',
          'green',
          t('Print or PDF', 'প্রিন্ট বা PDF'),
          t(
            'Only the letter is printed, not the website.',
            'শুধু চিঠি প্রিন্ট হয়, ওয়েবসাইট নয়।',
          ),
        ],
        [
          'lock',
          'amber',
          t('Private', 'গোপনীয়'),
          t(
            'Nothing is sent or saved on a server.',
            'কোনো সার্ভারে কিছু পাঠানো বা সংরক্ষণ হয় না।',
          ),
        ],
      ],
      how: [
        t(
          'The letter is assembled from your details: greeting, an opening for the chosen style, your motivation and achievements, a closing and your name. Empty optional parts are left out.',
          'আপনার তথ্য দিয়ে চিঠি সাজানো হয়: সম্ভাষণ, বাছাই করা ধরনের শুরু, আপনার আগ্রহ ও অর্জন, সমাপ্তি ও নাম। খালি ঐচ্ছিক অংশ বাদ যায়।',
        ),
        t(
          'Where you leave motivation or closing empty, a polite generic sentence is used. Replace it with your own before sending.',
          'আগ্রহ বা সমাপ্তি খালি রাখলে একটি ভদ্র সাধারণ বাক্য বসে। পাঠানোর আগে নিজের বাক্যে বদলান।',
        ),
        t(
          '“Print / Save PDF” prints only the letter; choose “Save as PDF” in the print dialog.',
          '“প্রিন্ট / PDF সংরক্ষণ” শুধু চিঠি প্রিন্ট করে; প্রিন্ট ডায়ালগে “Save as PDF” বাছাই করুন।',
        ),
      ],
      uses: [
        t('Applying by email with a short letter', 'ইমেইলে ছোট চিঠিসহ আবেদন'),
        t('Application letters for internships', 'ইন্টার্নশিপের আবেদনপত্র'),
        t('Explaining a career change', 'ক্যারিয়ার পরিবর্তনের ব্যাখ্যা'),
        t('A starting draft to personalise', 'নিজের মতো সাজানোর জন্য প্রাথমিক খসড়া'),
      ],
      examplesIntro: t(
        'Each example fills in sample details you can then replace.',
        'প্রতিটি উদাহরণ নমুনা তথ্য বসায়, পরে নিজের তথ্য দিন।',
      ),
      examples: [
        {
          badge: '🏦',
          title: t('Bank officer', 'ব্যাংক কর্মকর্তা'),
          sub: t('Professional style', 'পেশাদার ধরন'),
          values: {
            'letter-template': 'professional',
            'letter-name': 'Farhana Akter',
            'letter-contact': 'farhana@example.com · +880 1XXX-XXXXXX',
            'letter-company': t(
              'Human Resources, Example Bank PLC',
              'মানবসম্পদ বিভাগ, এক্সাম্পল ব্যাংক পিএলসি',
            ),
            'letter-role': t('Probationary Officer', 'প্রবেশনারি অফিসার'),
            'letter-motivation': t(
              'I admire the bank’s work in SME lending and want to build my career in it.',
              'এসএমই ঋণে ব্যাংকের কাজ আমাকে অনুপ্রাণিত করে, এখানে ক্যারিয়ার গড়তে চাই।',
            ),
            'letter-skills': t(
              'In my internship I reconciled 300+ accounts a month without errors.',
              'ইন্টার্নশিপে মাসে ৩০০-এর বেশি হিসাব নির্ভুলভাবে মিলিয়েছি।',
            ),
          },
        },
        {
          badge: '🔄',
          title: t('Teacher to trainer', 'শিক্ষক থেকে প্রশিক্ষক'),
          sub: t('Career change', 'ক্যারিয়ার পরিবর্তন'),
          values: {
            'letter-template': 'career',
            'letter-name': 'Mahmud Hasan',
            'letter-contact': 'mahmud@example.com',
            'letter-company': 'Example Training Ltd.',
            'letter-role': t('Corporate Trainer', 'কর্পোরেট প্রশিক্ষক'),
            'letter-motivation': t(
              'Ten years of classroom teaching taught me to explain clearly and keep people engaged.',
              'দশ বছরের শ্রেণিকক্ষের অভিজ্ঞতায় স্পষ্টভাবে বোঝানো ও মনোযোগ ধরে রাখা শিখেছি।',
            ),
          },
        },
      ],
    },
  });
};

// ---------------------------------------------------------------- Application checklist

const checklistItems = [
  ['cv', 'CV / Resume tailored to this job', 'চাকরির জন্য উপযোগী সিভি'],
  ['letter', 'Cover letter / application letter', 'কভার লেটার / আবেদনপত্র'],
  ['contact', 'Phone number and email checked', 'ফোন নম্বর ও ইমেইল যাচাই'],
  [
    'education',
    'Education certificates / transcripts (if requested)',
    'শিক্ষাগত সনদ / ট্রান্সক্রিপ্ট (চাওয়া হলে)',
  ],
  [
    'training',
    'Training and professional certificates (if relevant)',
    'প্রশিক্ষণ ও পেশাগত সনদ (প্রযোজ্য হলে)',
  ],
  ['experience', 'Experience, dates and references checked', 'অভিজ্ঞতা, তারিখ ও রেফারেন্স যাচাই'],
  ['photo', 'Photo / signature (only if requested)', 'ছবি / স্বাক্ষর (চাওয়া হলে)'],
  [
    'portfolio',
    'Portfolio or work samples (if relevant)',
    'পোর্টফোলিও বা কাজের নমুনা (প্রযোজ্য হলে)',
  ],
  ['eligibility', 'Job requirements and eligibility checked', 'চাকরির শর্ত ও যোগ্যতা যাচাই'],
  ['proofread', 'Spelling, dates and file formats reviewed', 'বানান, তারিখ ও ফাইল ফরম্যাট যাচাই'],
  ['submit', 'Application submitted and confirmation saved', 'আবেদন জমা ও নিশ্চিতকরণ সংরক্ষণ'],
] as const;

export const applicationChecklist: ToolView = (ctx) => {
  const t = (en: string, bn: string): string => tr(ctx, en, bn);
  const C = common(ctx);
  const local = (n: number): string => (ctx.lang === 'bn' ? toBanglaDigits(String(n)) : String(n));

  const role = textInput({
    id: 'checklist-role',
    placeholder: t('Job title / reference (optional)', 'পদের নাম / রেফারেন্স (ঐচ্ছিক)'),
  });
  bindMemo(role, ctx.memo, 'checklist-role');

  const inputs: HTMLInputElement[] = [];
  const list = h(
    'fieldset',
    { class: 'checklist-group' },
    h('legend', {}, t('Application documents and final review', 'আবেদনের নথি ও চূড়ান্ত যাচাই')),
  );
  for (const [id, en, bn] of checklistItems) {
    const input = h('input', { type: 'checkbox', id: `application-${id}`, class: 'check-input' });
    input.checked = ctx.memo[`application-${id}`] === '1';
    input.addEventListener('change', () => {
      ctx.memo[`application-${id}`] = input.checked ? '1' : '0';
      update();
    });
    inputs.push(input);
    list.append(h('div', { class: 'check' }, input, h('label', { for: input.id }, t(en, bn))));
  }

  const progress = h('p', { class: 'checklist-progress', role: 'status', 'aria-live': 'polite' });
  const bar = h('progress', {
    class: 'checklist-bar',
    max: String(checklistItems.length),
    value: '0',
  });
  bar.setAttribute('aria-label', t('Progress', 'অগ্রগতি'));
  const percentTile = scTile(t('Done', 'সম্পন্ন'), '0%', 'green', 'list-check');
  const leftTile = scTile(t('Still to do', 'বাকি'), '0', 'amber', 'clock');
  const remaining = h('ul', { class: 'checklist-remaining', role: 'list' });
  const status = h('p', { class: 'copy-status', role: 'status', 'aria-live': 'polite' });
  const tileValue = (tile: HTMLElement): HTMLElement =>
    tile.querySelector('dd > span:last-child') as HTMLElement;

  function update(): void {
    const done = inputs.filter((i) => i.checked).length;
    const pct = Math.round((done / inputs.length) * 100);
    progress.textContent = t(
      `${done} of ${inputs.length} complete (${pct}%)`,
      `${local(inputs.length)}টির মধ্যে ${local(done)}টি সম্পন্ন (${local(pct)}%)`,
    );
    bar.value = done;
    tileValue(percentTile).textContent = `${local(pct)}%`;
    tileValue(leftTile).textContent = local(inputs.length - done);
    remaining.replaceChildren(
      ...checklistItems
        .filter(([id]) => ctx.memo[`application-${id}`] !== '1')
        .map(([, en, bn]) => h('li', {}, t(en, bn))),
    );
  }

  const summary = (): string =>
    t('Application checklist', 'আবেদন চেকলিস্ট') +
    (val(ctx, 'checklist-role') ? ` — ${val(ctx, 'checklist-role')}` : '') +
    `\n${progress.textContent}\n\n` +
    checklistItems
      .map(([id, en, bn]) => (ctx.memo[`application-${id}`] === '1' ? '[x] ' : '[ ] ') + t(en, bn))
      .join('\n');

  const formCard = h(
    'div',
    { class: 'tool-form checklist-tool' },
    h('div', { class: 'field-grid' }, field(t('Job / application', 'চাকরি / আবেদন'), role).el),
    list,
  );
  const resultCard = h(
    'section',
    { class: 'result' },
    h('h2', { class: 'result-title' }, t('Progress', 'অগ্রগতি')),
    progress,
    bar,
    h('dl', { class: 'sc-tiles' }, percentTile, leftTile),
    h('h3', { class: 'checklist-remaining-title' }, t('Still to do', 'বাকি কাজ')),
    remaining,
    h(
      'div',
      { class: 'form-actions' },
      button(
        t('Copy checklist', 'চেকলিস্ট কপি করুন'),
        () => {
          void copyText(summary()).then((ok) => {
            status.textContent = ok
              ? t('Checklist copied.', 'চেকলিস্ট কপি হয়েছে।')
              : t('Copy unavailable.', 'কপি করা যায়নি।');
          });
        },
        'copy',
      ),
      button(t('Print / Save PDF', 'প্রিন্ট / PDF সংরক্ষণ'), () => printOnly(formCard), 'download'),
      button(
        t('Reset checklist', 'চেকলিস্ট রিসেট'),
        () => {
          for (const input of inputs) {
            input.checked = false;
            delete ctx.memo[input.id];
          }
          update();
          status.textContent = t('Checklist reset.', 'চেকলিস্ট রিসেট হয়েছে।');
        },
        'reset',
      ),
    ),
    status,
  );
  update();

  const layout = h('div', { class: 'tool-layout' }, formCard, resultCard);
  return showcase(ctx, layout, {
    id: 'cv-checklist',
    category: 'jobs',
    form: {
      icon: 'list-check',
      title: t('Your application', 'আপনার আবেদন'),
      intro: t(
        'Tick each item as you prepare it. Only give identity documents when they are really requested.',
        'প্রস্তুত হলে প্রতিটি টিক দিন। সত্যিই চাওয়া হলেই পরিচয়পত্র দিন।',
      ),
    },
    result: { icon: 'chart', title: t('Progress', 'অগ্রগতি') },
    features: [
      [
        'list-check',
        'blue',
        t('Eleven steps', 'এগারোটি ধাপ'),
        t(
          'From a tailored CV to saving the submission receipt.',
          'উপযোগী সিভি থেকে জমার রসিদ সংরক্ষণ পর্যন্ত।',
        ),
      ],
      [
        'chart',
        'green',
        t('Live progress', 'সঙ্গে সঙ্গে অগ্রগতি'),
        t('See what is done and what is still left.', 'কী হয়েছে আর কী বাকি তা দেখুন।'),
      ],
      [
        'download',
        'violet',
        t('Print or copy', 'প্রিন্ট বা কপি'),
        t(
          'Print just the checklist, or copy it as text.',
          'শুধু চেকলিস্ট প্রিন্ট করুন, বা টেক্সট হিসেবে কপি করুন।',
        ),
      ],
      [
        'lock',
        'amber',
        t('Private', 'গোপনীয়'),
        t(
          'Ticks stay in memory for this page session only.',
          'টিকগুলো শুধু এই পেজ সেশনের মেমোরিতে থাকে।',
        ),
      ],
    ],
    how: {
      title: C.how,
      paragraphs: [
        t(
          'Each tick is remembered while this page is open (also across a language switch) and is gone when you leave or reload. Nothing is saved or sent.',
          'পেজ খোলা থাকা পর্যন্ত প্রতিটি টিক মনে থাকে (ভাষা বদলালেও), পেজ ছাড়লে বা রিলোড করলে মুছে যায়। কিছু সংরক্ষণ বা পাঠানো হয় না।',
        ),
        t(
          'Only send sensitive documents (NID, passport, bank details) when the employer or an official process legitimately asks for them.',
          'নিয়োগকর্তা বা সরকারি প্রক্রিয়া বৈধভাবে চাইলেই সংবেদনশীল নথি (এনআইডি, পাসপোর্ট, ব্যাংকের তথ্য) পাঠান।',
        ),
      ],
    },
    uses: {
      title: C.uses,
      items: [
        t('Before submitting an online job application', 'অনলাইনে চাকরির আবেদন জমার আগে'),
        t('Preparing documents for an interview', 'ইন্টারভিউয়ের জন্য কাগজপত্র গোছানো'),
        t('Keeping several applications on track', 'একাধিক আবেদনের হিসাব রাখা'),
        t('Helping a family member apply', 'পরিবারের কাউকে আবেদনে সাহায্য করা'),
      ],
    },
    related: { title: C.related, intro: C.relatedIntro },
  });
};

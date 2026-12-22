import { wrapLines } from '../../calc/pdfText';
import { h } from '../../lib/dom';
import type { UiIcon } from '../icons';
import type { ToolContext, ToolView } from './kit';
import { scTile, showcase, type Tone } from './showcase';

type Mode = 'create' | 'merge' | 'pages' | 'reduce';
const copy = {
  en: {
    createTitle: 'Create PDF from text and images',
    mergeTitle: 'Merge or split PDF files',
    pagesTitle: 'Reorder, rotate or remove pages',
    reduceTitle: 'Reduce PDF file size',
    files: 'Choose PDF or image files',
    text: 'Text to include in the PDF',
    create: 'Create PDF',
    merge: 'Merge selected PDFs',
    split:
      'Split selected PDF into one-page files (downloads a ZIP is not supported; first page will be downloaded)',
    operation: 'Action',
    mergeAction: 'Merge all PDFs',
    splitAction: 'Extract page range',
    range: 'Page range (e.g. 1-3,5)',
    order: 'New page order (e.g. 3,1,2)',
    rotate: 'Rotate all pages',
    remove: 'Remove page range (e.g. 2,4-5)',
    process: 'Process PDF',
    reduce: 'Optimize and download PDF',
    working: 'Processing locally…',
    done: 'Your PDF is ready to download.',
    noFile: 'Choose at least one file first.',
    invalidRange: 'Enter a valid page range within the document.',
    error: 'Could not process this file. It may be encrypted, damaged, or unsupported.',
    charset:
      'The text contains characters (such as Bangla) that the built-in PDF font cannot show, so no PDF was made. Remove them, or use the browser’s Print → Save as PDF instead.',
    privacy: 'Privacy: files are processed in this browser only. Nothing is uploaded.',
    sizeBefore: 'Original size',
    sizeAfter: 'Output size',
    reduction: 'Size change',
    limit:
      'Note: pdf-lib can rewrite PDF structure, but cannot reliably recompress embedded images. The output may not be smaller.',
    download: 'Download PDF',
  },
  bn: {
    createTitle: 'টেক্সট ও ছবি থেকে PDF তৈরি',
    mergeTitle: 'PDF মার্জ বা স্প্লিট',
    pagesTitle: 'পেজ সাজান, ঘোরান বা মুছুন',
    reduceTitle: 'PDF ফাইলের সাইজ কমান',
    files: 'PDF বা ছবির ফাইল বাছাই করুন',
    text: 'PDF-এ যোগ করার টেক্সট',
    create: 'PDF তৈরি করুন',
    merge: 'নির্বাচিত PDF মার্জ করুন',
    split: 'নির্বাচিত PDF-এর এক পৃষ্ঠার ফাইল তৈরি (ZIP সমর্থিত নয়; প্রথম পৃষ্ঠা ডাউনলোড হবে)',
    operation: 'কাজ',
    mergeAction: 'সব PDF একত্র করুন',
    splitAction: 'পেজ রেঞ্জ বের করুন',
    range: 'পেজ রেঞ্জ (যেমন 1-3,5)',
    order: 'নতুন পেজ ক্রম (যেমন 3,1,2)',
    rotate: 'সব পেজ ঘোরান',
    remove: 'যে পেজ মুছবেন (যেমন 2,4-5)',
    process: 'PDF প্রসেস করুন',
    reduce: 'অপ্টিমাইজ করে PDF ডাউনলোড',
    working: 'ব্রাউজারেই প্রসেস হচ্ছে…',
    done: 'আপনার PDF ডাউনলোডের জন্য প্রস্তুত।',
    noFile: 'প্রথমে অন্তত একটি ফাইল বাছাই করুন।',
    invalidRange: 'ডকুমেন্টের মধ্যে সঠিক পেজ রেঞ্জ দিন।',
    error: 'ফাইল প্রসেস করা যায়নি। ফাইলটি এনক্রিপ্টেড, ক্ষতিগ্রস্ত বা অসমর্থিত হতে পারে।',
    charset:
      'লেখায় এমন অক্ষর (যেমন বাংলা) আছে যা বিল্ট-ইন PDF ফন্ট দেখাতে পারে না, তাই PDF তৈরি হয়নি। সেগুলো বাদ দিন, অথবা ব্রাউজারের Print → Save as PDF ব্যবহার করুন।',
    privacy: 'গোপনীয়তা: ফাইল শুধু এই ব্রাউজারেই প্রসেস হয়। কোথাও আপলোড হয় না।',
    sizeBefore: 'মূল সাইজ',
    sizeAfter: 'আউটপুট সাইজ',
    reduction: 'সাইজ পরিবর্তন',
    limit:
      'দ্রষ্টব্য: pdf-lib PDF কাঠামো নতুন করে লিখতে পারে, তবে এমবেড করা ছবি নির্ভরযোগ্যভাবে পুনরায় কমপ্রেস করতে পারে না। আউটপুট ছোট নাও হতে পারে।',
    download: 'PDF ডাউনলোড',
  },
} as const;

/** Page content for the illustrated layout (see showcase.ts), per tool and language. */
interface PdfPageText {
  intro: string;
  features: [string, string, string, string, string, string, string, string];
  how: string[];
  uses: [string, string, string, string];
}

const PAGE: Record<'en' | 'bn', Record<Mode, PdfPageText>> = {
  en: {
    create: {
      intro: 'Choose images or text files, or type text. Each image becomes a page.',
      features: [
        'Images to PDF',
        'JPEG and PNG pictures each become an A4 page, scaled to fit.',
        'Text to PDF',
        'Typed text or .txt/.md files are laid out on A4 pages with line wrapping.',
        'Mix both',
        'Images first, then text, in the order you chose them.',
        'Never uploaded',
        'The PDF is built in this browser tab with pdf-lib.',
      ],
      how: [
        'Pictures are placed on A4 pages and scaled down to fit inside the margins, keeping their proportions. Text is set in Helvetica with automatic line wrapping and new pages as needed.',
        'The built-in PDF font covers Latin text only. Text with Bangla or other scripts is refused rather than printed as empty boxes; for Bangla, use the browser’s Print → Save as PDF.',
        'Nothing is uploaded: the files are read and the PDF is written in your browser, then downloaded.',
      ],
      uses: [
        'Scanned documents or photos into one PDF',
        'Certificates and mark sheets for applications',
        'Notes or a letter as a simple PDF',
        'Receipts and screenshots in one file',
      ],
    },
    merge: {
      intro: 'Choose PDFs to join, or one PDF and a page range to extract.',
      features: [
        'Merge',
        'Join several PDFs into one, in the order you chose them.',
        'Extract pages',
        'Copy a range such as 1-3,5 into a new PDF.',
        'Pages kept as they are',
        'Pages are copied, not re-printed, so text stays sharp.',
        'Never uploaded',
        'Everything happens in this browser tab.',
      ],
      how: [
        'Merge copies every page of each PDF, in the order the files were chosen, into a new document.',
        'Extract copies only the pages in your range (for example 1-3,5) from the first PDF. Page numbers start at 1.',
        'Encrypted or damaged PDFs cannot be opened and are reported as errors. Nothing is uploaded.',
      ],
      uses: [
        'Joining an application form with its attachments',
        'Combining chapters or scanned pages',
        'Taking a few pages out of a long report',
        'Sending only the pages someone needs',
      ],
    },
    pages: {
      intro: 'Choose a PDF, then set a new page order, or rotate pages and remove some.',
      features: [
        'Reorder',
        'Give a new order such as 3,1,2 for every page.',
        'Rotate',
        'Turn all pages by 90°, 180° or 270°.',
        'Remove pages',
        'Delete a range such as 2,4-5; the last page is never removed.',
        'Never uploaded',
        'Pages are rearranged in this browser tab.',
      ],
      how: [
        'A new order must list every page exactly once (for example 3,1,2 for a 3-page PDF). When an order is given, rotation and removal are not applied in the same run.',
        'Without a new order, all pages are rotated by the chosen angle, then the pages in “Remove” are deleted. A PDF always keeps at least one page.',
        'Nothing is uploaded; the edited PDF is downloaded to your device.',
      ],
      uses: [
        'Fixing scanned pages in the wrong order',
        'Turning sideways scans upright',
        'Removing blank or extra pages',
        'Preparing a PDF before submitting it',
      ],
    },
    reduce: {
      intro:
        'Choose a PDF. It is rewritten in a more compact form and the sizes are compared honestly.',
      features: [
        'Compact rewrite',
        'The PDF structure is saved with object streams, which often saves space.',
        'Honest sizes',
        'Original and new size are shown, even when the file does not get smaller.',
        'Same content',
        'Pages, text and pictures are kept as they are.',
        'Never uploaded',
        'The PDF is processed in this browser tab.',
      ],
      how: [
        'The PDF is loaded and saved again with compressed object streams. This removes some overhead, but embedded pictures are not recompressed, so the result may not be much smaller.',
        'The original size, the new size and the change are shown so you can decide which file to use.',
        'Nothing is uploaded; the optimized PDF is downloaded to your device.',
      ],
      uses: [
        'Getting under an upload size limit',
        'Making PDFs from some apps leaner',
        'Checking how large a PDF really is',
        'Before sending a PDF by email',
      ],
    },
  },
  bn: {
    create: {
      intro: 'ছবি বা টেক্সট ফাইল বাছাই করুন, বা টেক্সট লিখুন। প্রতিটি ছবি একটি পেজ হয়।',
      features: [
        'ছবি থেকে PDF',
        'JPEG ও PNG ছবি প্রতিটি একটি A4 পেজে, মাপমতো বসে।',
        'টেক্সট থেকে PDF',
        'লেখা টেক্সট বা .txt/.md ফাইল লাইন ভেঙে A4 পেজে বসে।',
        'দুটোই একসঙ্গে',
        'আগে ছবি, তারপর টেক্সট, যে ক্রমে বাছাই করেছেন।',
        'কখনো আপলোড নয়',
        'PDF এই ব্রাউজার ট্যাবেই pdf-lib দিয়ে তৈরি হয়।',
      ],
      how: [
        'ছবি A4 পেজে বসানো হয় এবং অনুপাত ঠিক রেখে মার্জিনের ভেতরে ছোট করা হয়। টেক্সট Helvetica ফন্টে, স্বয়ংক্রিয় লাইন ভাঙা ও প্রয়োজনমতো নতুন পেজে বসে।',
        'বিল্ট-ইন PDF ফন্টে শুধু ইংরেজি অক্ষর আছে। বাংলা বা অন্য লিপির লেখা ফাঁকা বাক্স হয়ে ছাপার বদলে প্রত্যাখ্যান করা হয়; বাংলার জন্য ব্রাউজারের Print → Save as PDF ব্যবহার করুন।',
        'কিছু আপলোড হয় না: ফাইল পড়া ও PDF লেখা আপনার ব্রাউজারেই হয়, তারপর ডাউনলোড হয়।',
      ],
      uses: [
        'স্ক্যান করা কাগজ বা ছবি এক PDF-এ',
        'আবেদনের জন্য সনদ ও মার্কশিট',
        'নোট বা চিঠি সাধারণ PDF-এ',
        'রসিদ ও স্ক্রিনশট এক ফাইলে',
      ],
    },
    merge: {
      intro: 'জোড়া দেওয়ার PDF বাছাই করুন, বা একটি PDF ও বের করার পেজ রেঞ্জ দিন।',
      features: [
        'মার্জ',
        'কয়েকটি PDF বাছাইয়ের ক্রমে এক ফাইলে জোড়া দিন।',
        'পেজ বের করা',
        '1-3,5 এর মতো রেঞ্জ নতুন PDF-এ নিন।',
        'পেজ অপরিবর্তিত',
        'পেজ কপি হয়, নতুন করে ছাপা হয় না, তাই লেখা ঝকঝকে থাকে।',
        'কখনো আপলোড নয়',
        'সব কাজ এই ব্রাউজার ট্যাবেই।',
      ],
      how: [
        'মার্জে প্রতিটি PDF-এর সব পেজ, ফাইল বাছাইয়ের ক্রমে, নতুন ডকুমেন্টে কপি হয়।',
        'বের করার সময় প্রথম PDF থেকে শুধু আপনার রেঞ্জের পেজ (যেমন 1-3,5) কপি হয়। পেজ নম্বর ১ থেকে শুরু।',
        'এনক্রিপ্টেড বা ক্ষতিগ্রস্ত PDF খোলা যায় না, ত্রুটি হিসেবে জানানো হয়। কিছু আপলোড হয় না।',
      ],
      uses: [
        'আবেদন ফর্মের সঙ্গে সংযুক্তি জোড়া',
        'অধ্যায় বা স্ক্যান করা পেজ একত্র',
        'লম্বা রিপোর্ট থেকে কয়েকটি পেজ নেওয়া',
        'যার যে পেজ দরকার শুধু তা পাঠানো',
      ],
    },
    pages: {
      intro: 'একটি PDF বাছাই করে নতুন পেজ ক্রম দিন, বা পেজ ঘোরান ও কিছু মুছুন।',
      features: [
        'ক্রম বদল',
        'সব পেজের জন্য নতুন ক্রম দিন, যেমন 3,1,2।',
        'ঘোরানো',
        'সব পেজ ৯০°, ১৮০° বা ২৭০° ঘোরান।',
        'পেজ মোছা',
        '2,4-5 এর মতো রেঞ্জ মুছুন; শেষ পেজটি কখনো মোছা হয় না।',
        'কখনো আপলোড নয়',
        'পেজ এই ব্রাউজার ট্যাবেই সাজানো হয়।',
      ],
      how: [
        'নতুন ক্রমে প্রতিটি পেজ ঠিক একবার থাকতে হবে (যেমন ৩ পেজের PDF-এ 3,1,2)। ক্রম দিলে সেবার ঘোরানো ও মোছা প্রয়োগ হয় না।',
        'ক্রম না দিলে সব পেজ নির্বাচিত কোণে ঘোরে, তারপর “মুছবেন” ঘরের পেজগুলো মোছা হয়। PDF-এ সবসময় অন্তত একটি পেজ থাকে।',
        'কিছু আপলোড হয় না; সম্পাদিত PDF আপনার ডিভাইসে ডাউনলোড হয়।',
      ],
      uses: [
        'ভুল ক্রমের স্ক্যান করা পেজ ঠিক করা',
        'কাত হওয়া স্ক্যান সোজা করা',
        'ফাঁকা বা বাড়তি পেজ বাদ দেওয়া',
        'জমা দেওয়ার আগে PDF গুছিয়ে নেওয়া',
      ],
    },
    reduce: {
      intro: 'একটি PDF বাছাই করুন। এটি আরও সংক্ষিপ্তভাবে লেখা হয় এবং আকার সৎভাবে তুলনা করা হয়।',
      features: [
        'সংক্ষিপ্ত রূপ',
        'অবজেক্ট স্ট্রিমসহ PDF কাঠামো সেভ হয়, যাতে প্রায়ই জায়গা বাঁচে।',
        'সৎ আকার',
        'ফাইল ছোট না হলেও মূল ও নতুন আকার দেখানো হয়।',
        'একই বিষয়বস্তু',
        'পেজ, লেখা ও ছবি যেমন আছে তেমন থাকে।',
        'কখনো আপলোড নয়',
        'PDF এই ব্রাউজার ট্যাবেই প্রসেস হয়।',
      ],
      how: [
        'PDF লোড করে কমপ্রেসড অবজেক্ট স্ট্রিমসহ আবার সেভ করা হয়। এতে কিছু বাড়তি অংশ কমে, তবে এমবেড করা ছবি নতুন করে কমপ্রেস হয় না, তাই ফল খুব ছোট নাও হতে পারে।',
        'মূল আকার, নতুন আকার ও পরিবর্তন দেখানো হয়, যাতে কোন ফাইল ব্যবহার করবেন ঠিক করতে পারেন।',
        'কিছু আপলোড হয় না; অপ্টিমাইজ করা PDF আপনার ডিভাইসে ডাউনলোড হয়।',
      ],
      uses: [
        'আপলোডের আকার-সীমার নিচে নামানো',
        'কিছু অ্যাপের PDF হালকা করা',
        'PDF আসলে কত বড় তা দেখা',
        'ইমেইলে পাঠানোর আগে',
      ],
    },
  },
};

const SC = {
  en: {
    resultTitle: 'Your PDF',
    resultEmpty:
      'Choose your files and press the button. The PDF is made here and downloaded to your device.',
    outputFile: 'Downloaded file',
    outputSize: 'Size',
    howTitle: 'How does it work?',
    usesTitle: 'Common uses',
    relatedTitle: 'Related tools',
    relatedIntro: 'More tools in Privacy-First File Tools.',
  },
  bn: {
    resultTitle: 'আপনার PDF',
    resultEmpty: 'ফাইল বাছাই করে বাটন চাপুন। PDF এখানেই তৈরি হয়ে আপনার ডিভাইসে ডাউনলোড হবে।',
    outputFile: 'ডাউনলোড করা ফাইল',
    outputSize: 'আকার',
    howTitle: 'কীভাবে কাজ করে?',
    usesTitle: 'যে কাজে লাগে',
    relatedTitle: 'সম্পর্কিত টুল',
    relatedIntro: 'প্রাইভেসি-প্রথম ফাইল টুলের আরও টুল।',
  },
} as const;

const IDS: Record<Mode, string> = {
  create: 'pdf-create',
  merge: 'pdf-merge',
  pages: 'pdf-tools',
  reduce: 'pdf-compress',
};
const ICONS: Record<Mode, [UiIcon, UiIcon, UiIcon, UiIcon, UiIcon]> = {
  // form icon, then the four feature icons
  create: ['file-plus', 'image', 'doc', 'layers', 'lock'],
  merge: ['layers', 'layers', 'pages', 'check', 'lock'],
  pages: ['pages', 'swap', 'reset', 'file-minus', 'lock'],
  reduce: ['compress', 'compress', 'chart', 'check', 'lock'],
};

const bytes = (n: number): string =>
  n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / (1024 * 1024)).toFixed(2)} MB`;

function parsePages(value: string, total: number): number[] {
  const pages = new Set<number>();
  for (const part of value
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) throw new Error('range');
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start || end > total) throw new Error('range');
    for (let n = start; n <= end; n++) pages.add(n - 1);
  }
  if (!pages.size) throw new Error('range');
  return [...pages].sort((a, b) => a - b);
}

function savePdf(bytesData: Uint8Array, name: string): void {
  const blob = new Blob([bytesData.slice().buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function tool(ctx: ToolContext, mode: Mode): HTMLElement {
  const s = copy[ctx.lang];
  const title =
    mode === 'create'
      ? s.createTitle
      : mode === 'merge'
        ? s.mergeTitle
        : mode === 'pages'
          ? s.pagesTitle
          : s.reduceTitle;
  const P = PAGE[ctx.lang][mode];
  const C = SC[ctx.lang];
  const privacy = h('p', { class: 'field-hint', role: 'note' }, s.privacy);
  const fileInput = h('input', {
    id: `pdf-${mode}-files`,
    class: 'input',
    type: 'file',
    accept: mode === 'create' ? 'image/*,.txt,.md' : 'application/pdf,.pdf',
    ...(mode === 'create' || mode === 'merge' ? { multiple: '' } : {}),
  }) as HTMLInputElement;
  const fileField = h(
    'div',
    { class: 'field' },
    h('label', { class: 'field-label', for: `pdf-${mode}-files` }, s.files),
    fileInput,
  );
  const textArea = h('textarea', {
    id: `pdf-${mode}-text`,
    class: 'input',
    rows: '8',
    placeholder: s.text,
  }) as HTMLTextAreaElement;
  const textField = h(
    'div',
    { class: 'field' },
    h('label', { class: 'field-label', for: `pdf-${mode}-text` }, s.text),
    textArea,
  );
  const actionSelect = h(
    'select',
    { id: `pdf-${mode}-operation`, class: 'input' },
    h('option', { value: 'merge' }, s.mergeAction),
    h('option', { value: 'split' }, s.splitAction),
  ) as HTMLSelectElement;
  const actionField = h(
    'div',
    { class: 'field' },
    h('label', { class: 'field-label', for: `pdf-${mode}-operation` }, s.operation),
    actionSelect,
  );
  const rangeInput = h('input', {
    id: `pdf-${mode}-range`,
    class: 'input',
    type: 'text',
    placeholder: s.range,
  }) as HTMLInputElement;
  const rangeField = h(
    'div',
    { class: 'field' },
    h('label', { class: 'field-label', for: `pdf-${mode}-range` }, s.range),
    rangeInput,
  );
  const orderInput = h('input', {
    id: `pdf-${mode}-order`,
    class: 'input',
    type: 'text',
    placeholder: s.order,
  }) as HTMLInputElement;
  const orderField = h(
    'div',
    { class: 'field' },
    h('label', { class: 'field-label', for: `pdf-${mode}-order` }, s.order),
    orderInput,
  );
  const rotateSelect = h(
    'select',
    { id: `pdf-${mode}-rotate`, class: 'input' },
    h('option', { value: '90' }, '90°'),
    h('option', { value: '180' }, '180°'),
    h('option', { value: '270' }, '270°'),
  ) as HTMLSelectElement;
  const rotateField = h(
    'div',
    { class: 'field' },
    h('label', { class: 'field-label', for: `pdf-${mode}-rotate` }, s.rotate),
    rotateSelect,
  );
  const removeInput = h('input', {
    id: `pdf-${mode}-remove`,
    class: 'input',
    type: 'text',
    placeholder: s.remove,
  }) as HTMLInputElement;
  const removeField = h(
    'div',
    { class: 'field' },
    h('label', { class: 'field-label', for: `pdf-${mode}-remove` }, s.remove),
    removeInput,
  );
  const button = h(
    'button',
    { class: 'btn btn-primary', type: 'button' },
    mode === 'create'
      ? s.create
      : mode === 'merge'
        ? s.merge
        : mode === 'pages'
          ? s.process
          : s.reduce,
  ) as HTMLButtonElement;
  const status = h('p', { class: 'result-message', role: 'status', 'aria-live': 'polite' });
  const emptyHint = h('p', { class: 'result-empty' }, C.resultEmpty);
  const tileValue = (tile: HTMLElement): HTMLElement =>
    tile.querySelector('dd > span:last-child') as HTMLElement;
  // Size comparison (Reduce PDF Size only).
  const beforeTile = scTile(s.sizeBefore, '—', 'blue', 'doc');
  const afterTile = scTile(s.sizeAfter, '—', 'green', 'compress');
  const changeTile = scTile(s.reduction, '—', 'violet', 'chart');
  const sizeBefore = tileValue(beforeTile);
  const sizeAfter = tileValue(afterTile);
  const sizeChange = tileValue(changeTile);
  const results = h(
    'dl',
    { class: 'result-panel sc-tiles', hidden: '' },
    beforeTile,
    afterTile,
    changeTile,
  );
  // The file that was downloaded (the other tools).
  const fileTile = scTile(C.outputFile, '—', 'blue', 'download');
  const fileSizeTile = scTile(C.outputSize, '—', 'green', 'doc');
  const outputInfo = h('dl', { class: 'sc-tiles pdf-output', hidden: '' }, fileTile, fileSizeTile);

  const fields =
    mode === 'create'
      ? [fileField, textField]
      : mode === 'merge'
        ? [fileField, actionField, rangeField]
        : mode === 'pages'
          ? [fileField, orderField, rotateField, removeField]
          : [fileField];
  const form = h(
    'div',
    { class: 'tool-form' },
    ...fields,
    privacy,
    mode === 'reduce' ? h('p', { class: 'field-hint' }, s.limit) : null,
    h('div', { class: 'form-actions' }, button),
  );
  const resultCard = h(
    'section',
    { class: 'result' },
    h('h2', { class: 'result-title' }, C.resultTitle),
    emptyHint,
    status,
    results,
    outputInfo,
  );
  const root = h('div', { class: 'tool-layout pdf-tool' }, form, resultCard);
  // "Extract page range" needs the range; "Merge all PDFs" does not.
  if (mode === 'merge') rangeField.hidden = actionSelect.value !== 'split';
  if (mode === 'merge')
    actionSelect.addEventListener('change', () => {
      rangeField.hidden = actionSelect.value !== 'split';
    });
  if (mode === 'pages') {
    orderField.hidden = false;
    rotateField.hidden = false;
    removeField.hidden = false;
  }
  let busy = false;
  button.addEventListener('click', async () => {
    if (busy) return;
    const files = [...(fileInput.files ?? [])];
    if (mode !== 'create' && files.length === 0) {
      emptyHint.hidden = true;
      status.textContent = s.noFile;
      return;
    }
    busy = true;
    button.disabled = true;
    emptyHint.hidden = true;
    status.textContent = s.working;
    results.hidden = true;
    outputInfo.hidden = true;
    try {
      // Loaded on first use only; a failed load is reported like any other failure below.
      const { PDFDocument, StandardFonts, degrees, rgb } = await import('../../lib/pdfLib');
      let output: Uint8Array;
      let filename = 'nextgen-document.pdf';
      if (mode === 'create') {
        const pdf = await PDFDocument.create();
        if (textArea.value.trim()) {
          const font = await pdf.embedFont(StandardFonts.Helvetica);
          const size = 11;
          const lineHeight = 16;
          const margin = 48;
          let page = pdf.addPage();
          let lines: string[];
          try {
            lines = wrapLines(textArea.value, page.getWidth() - margin * 2, (t) =>
              font.widthOfTextAtSize(t, size),
            );
          } catch {
            // The standard PDF font can only encode Latin (WinAnsi) characters.
            throw new Error('charset');
          }
          let y = page.getHeight() - 52;
          for (const line of lines) {
            if (y < margin) {
              page = pdf.addPage();
              y = page.getHeight() - 52;
            }
            if (line)
              page.drawText(line, { x: margin, y, size, font, color: rgb(0.12, 0.16, 0.22) });
            y -= lineHeight;
          }
        }
        for (const file of files) {
          if (!file.type.startsWith('image/')) continue;
          const data = new Uint8Array(await file.arrayBuffer());
          let image;
          if (file.type === 'image/png') image = await pdf.embedPng(data);
          else if (file.type === 'image/jpeg' || file.type === 'image/jpg')
            image = await pdf.embedJpg(data);
          else {
            const bitmap = await createImageBitmap(file);
            const canvas = document.createElement('canvas');
            canvas.width = bitmap.width;
            canvas.height = bitmap.height;
            canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
            bitmap.close();
            const png = await new Promise<Blob>((resolve, reject) =>
              canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('image'))), 'image/png'),
            );
            image = await pdf.embedPng(new Uint8Array(await png.arrayBuffer()));
          }
          const page = pdf.addPage([image.width, image.height]);
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        }
        if (!textArea.value.trim() && !files.some((f) => f.type.startsWith('image/')))
          throw new Error('empty');
        output = await pdf.save();
        filename = 'nextgen-created.pdf';
      } else if (mode === 'merge') {
        const selected = files.filter(
          (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'),
        );
        if (!selected.length) throw new Error('empty');
        if (actionSelect.value === 'merge') {
          const dest = await PDFDocument.create();
          for (const file of selected) {
            const src = await PDFDocument.load(await file.arrayBuffer());
            const pages = await dest.copyPages(src, src.getPageIndices());
            pages.forEach((p) => dest.addPage(p));
          }
          output = await dest.save();
          filename = 'merged.pdf';
        } else {
          const src = await PDFDocument.load(await selected[0]!.arrayBuffer());
          const indices = parsePages(rangeInput.value, src.getPageCount());
          const dest = await PDFDocument.create();
          (await dest.copyPages(src, indices)).forEach((p) => dest.addPage(p));
          output = await dest.save();
          filename = 'split-pages.pdf';
        }
      } else {
        const file = files.find(
          (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'),
        );
        if (!file) throw new Error('empty');
        const src = await PDFDocument.load(await file.arrayBuffer());
        if (mode === 'pages') {
          const pages = src.getPages();
          const order = orderInput.value.trim();
          if (order) {
            const nums = order.split(',').map((n) => Number(n.trim()));
            if (
              nums.length !== pages.length ||
              nums.some((n) => !Number.isInteger(n) || n < 1 || n > pages.length) ||
              new Set(nums).size !== pages.length
            )
              throw new Error('range');
            const copyDoc = await PDFDocument.create();
            (
              await copyDoc.copyPages(
                src,
                nums.map((n) => n - 1),
              )
            ).forEach((p) => copyDoc.addPage(p));
            output = await copyDoc.save();
            filename = 'reordered.pdf';
          } else {
            const angle = Number(rotateSelect.value);
            pages.forEach((p) => p.setRotation(degrees((p.getRotation().angle + angle) % 360)));
            const remove = removeInput.value.trim();
            if (remove) {
              const indices = parsePages(remove, src.getPageCount());
              indices
                .sort((a, b) => b - a)
                .forEach((i) => {
                  if (src.getPageCount() > 1) src.removePage(i);
                });
            }
            output = await src.save();
            filename = 'edited-pages.pdf';
          }
        } else {
          output = await src.save({ useObjectStreams: true, addDefaultPage: false });
          filename = 'optimized.pdf';
          sizeBefore.textContent = bytes(file.size);
          sizeAfter.textContent = bytes(output.byteLength);
          const delta = output.byteLength - file.size;
          sizeChange.textContent = `${delta <= 0 ? '−' : '+'}${bytes(Math.abs(delta))} (${Math.round((Math.abs(delta) / Math.max(file.size, 1)) * 100)}%)`;
          results.hidden = false;
        }
      }
      savePdf(output, filename);
      status.textContent = s.done;
      if (mode !== 'reduce') {
        tileValue(fileTile).textContent = filename;
        tileValue(fileSizeTile).textContent = bytes(output.byteLength);
        outputInfo.hidden = false;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      status.textContent =
        message === 'range' ? s.invalidRange : message === 'charset' ? s.charset : s.error;
    } finally {
      busy = false;
      button.disabled = false;
    }
  });
  const tones: Tone[] = ['blue', 'green', 'violet', 'amber'];
  const [formIcon, ...featureIcons] = ICONS[mode];
  return showcase(ctx, root, {
    id: IDS[mode],
    category: 'files',
    form: { icon: formIcon, title, intro: P.intro },
    result: { icon: 'doc', title: C.resultTitle },
    features: featureIcons.map((name, i) => [
      name,
      tones[i]!,
      P.features[i * 2]!,
      P.features[i * 2 + 1]!,
    ]),
    how: { title: C.howTitle, paragraphs: P.how },
    uses: { title: C.usesTitle, items: P.uses },
    related: { title: C.relatedTitle, intro: C.relatedIntro },
  });
}

export const pdfCreate: ToolView = (ctx) => tool(ctx, 'create');
export const pdfMergeSplit: ToolView = (ctx) => tool(ctx, 'merge');
export const pdfPageTools: ToolView = (ctx) => tool(ctx, 'pages');
export const pdfReduceSize: ToolView = (ctx) => tool(ctx, 'reduce');

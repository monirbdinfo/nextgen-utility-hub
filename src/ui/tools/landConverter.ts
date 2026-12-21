import { toBanglaDigits } from '../../calc/digits';
import {
  LAND_UNIT_IDS,
  bighaBreakdown,
  convertLand,
  formatArea,
  isLandUnit,
  parseLandAmount,
  type LandUnit,
} from '../../calc/land';
import { defineStrings } from '../../i18n';
import type { ToolView } from './kit';
import { toolForm, type Outcome } from './toolForm';

const S = defineStrings({
  en: {
    amount: 'Area',
    amountHint: 'English or Bangla digits, e.g. 5, 2.5 or ৩৩',
    unit: 'Unit',
    submit: 'Convert',
    breakdown: 'In bigha, katha and chhatak',
    breakdownValue: '{b} bigha {k} katha {c} chhatak',
    breakdownRest: '{b} bigha {k} katha {c} chhatak + {f} sq ft',
    decimal: 'Decimal (shatak)',
    katha: 'Katha',
    bigha: 'Bigha',
    acre: 'Acre',
    chhatak: 'Chhatak',
    ojutangsho: 'Ojutangsho (1/100 decimal)',
    sqft: 'Square feet',
    sqyd: 'Square yards',
    sqm: 'Square metres',
    hectare: 'Hectare',
    empty: 'Enter an area.',
    invalid: 'Enter a number, such as 5 or 2.5.',
    negative: 'The area cannot be negative.',
    'too-large': 'This area is too large to convert.',
    n1: 'Standard units: 1 acre = 100 decimals = 43,560 sq ft; 1 decimal = 435.6 sq ft; 1 katha = 720 sq ft = 16 chhatak; 1 bigha = 20 katha = 14,400 sq ft.',
    n2: '“1 bigha = 33 decimals” and “1 katha = 1.65 decimals” are rounded figures: the exact values are 33.0579 and 1.6529 decimals.',
    n3: 'Regional units such as gonda, kani and kear differ between districts and are not included. For legal work, check the unit used in the deed or by the local land office.',
    n4: 'Results are rounded to 4 decimals for display. Everything is calculated in your browser.',
  },
  bn: {
    amount: 'পরিমাণ',
    amountHint: 'বাংলা বা ইংরেজি অঙ্কে, যেমন ৫, ২.৫ বা 33',
    unit: 'একক',
    submit: 'রূপান্তর করুন',
    breakdown: 'বিঘা, কাঠা ও ছটাকে',
    breakdownValue: '{b} বিঘা {k} কাঠা {c} ছটাক',
    breakdownRest: '{b} বিঘা {k} কাঠা {c} ছটাক + {f} বর্গফুট',
    decimal: 'শতাংশ (শতক)',
    katha: 'কাঠা',
    bigha: 'বিঘা',
    acre: 'একর',
    chhatak: 'ছটাক',
    ojutangsho: 'অযুতাংশ (১/১০০ শতাংশ)',
    sqft: 'বর্গফুট',
    sqyd: 'বর্গগজ',
    sqm: 'বর্গমিটার',
    hectare: 'হেক্টর',
    empty: 'পরিমাণ লিখুন।',
    invalid: 'একটি সংখ্যা লিখুন, যেমন ৫ বা ২.৫।',
    negative: 'পরিমাণ ঋণাত্মক হতে পারে না।',
    'too-large': 'পরিমাণটি রূপান্তরের জন্য অনেক বড়।',
    n1: 'প্রচলিত একক: ১ একর = ১০০ শতাংশ = ৪৩,৫৬০ বর্গফুট; ১ শতাংশ = ৪৩৫.৬ বর্গফুট; ১ কাঠা = ৭২০ বর্গফুট = ১৬ ছটাক; ১ বিঘা = ২০ কাঠা = ১৪,৪০০ বর্গফুট।',
    n2: '“১ বিঘা = ৩৩ শতাংশ” ও “১ কাঠা = ১.৬৫ শতাংশ” আনুমানিক হিসাব: সঠিক মান ৩৩.০৫৭৯ ও ১.৬৫২৯ শতাংশ।',
    n3: 'গণ্ডা, কানি, কেয়ারের মতো আঞ্চলিক একক জেলাভেদে আলাদা, তাই এখানে রাখা হয়নি। আইনি কাজে দলিলে বা স্থানীয় ভূমি অফিসে ব্যবহৃত একক মিলিয়ে নিন।',
    n4: 'ফলাফল দেখানোর জন্য ৪ দশমিক ঘর পর্যন্ত রাখা হয়েছে। সব হিসাব আপনার ব্রাউজারেই হয়।',
  },
});

export const landConverter: ToolView = (ctx) => {
  const L = S(ctx.lang);
  const num = (x: number): string => {
    const s = formatArea(x);
    return ctx.lang === 'bn' ? toBanglaDigits(s) : s;
  };
  const int = (x: number): string => (ctx.lang === 'bn' ? toBanglaDigits(String(x)) : String(x));

  return toolForm(ctx, {
    prefix: 'land',
    submit: L('submit'),
    live: true,
    computeOnOpen: true,
    errorText: (code) => L(code as 'empty' | 'invalid' | 'negative' | 'too-large'),
    notesText: [L('n1'), L('n2'), L('n3'), L('n4')],
    fields: [
      {
        key: 'amount',
        kind: 'text',
        label: L('amount'),
        hint: L('amountHint'),
        inputmode: 'decimal',
        default: '1',
      },
      {
        key: 'unit',
        kind: 'select',
        label: L('unit'),
        options: LAND_UNIT_IDS.map((id): [string, string] => [id, L(id)]),
        default: 'bigha',
      },
    ],
    compute({ amount = '', unit = '' }): Outcome {
      const parsed = parseLandAmount(amount);
      if (!parsed.ok) return { field: 'amount', error: parsed.error };
      const from: LandUnit = isLandUnit(unit) ? unit : 'bigha';
      const r = convertLand(parsed.value, from);
      if (!r.ok) return { field: 'amount', error: r.error };
      const v = r.value;
      const b = bighaBreakdown(v.sqft);
      const vars = { b: int(b.bigha), k: int(b.katha), c: int(b.chhatak), f: num(b.sqft) };
      return {
        rows: [
          // The units most used in Bangladesh first, without the one typed in.
          ...LAND_UNIT_IDS.filter((id) => id !== from).map((id, i) => ({
            label: L(id),
            value: num(v[id]),
            primary: i === 0,
            copy: true,
          })),
          {
            label: L('breakdown'),
            value: L(b.sqft ? 'breakdownRest' : 'breakdownValue', vars),
          },
        ],
      };
    },
  });
};

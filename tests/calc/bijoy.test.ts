import { describe, expect, it } from 'vitest';
import { bijoyToUnicode, looksLikeBijoy, unicodeToBijoy } from '../../src/calc/bijoy';

// Output is NFC, where ড় and য় are a letter + nukta. Written out so the test does not depend on
// how an editor stores them.
const YA = '\u09af\u09bc';
const RRA = '\u09a1\u09bc';

/** Well-known Bijoy (SutonnyMJ) spellings and their Unicode text. */
const PAIRS: Array<[string, string]> = [
  ['Avgvi †mvbvi evsjv', 'আমার সোনার বাংলা'],
  ['evsjv‡`k', 'বাংলাদেশ'],
  ['MYcÖRvZš¿x', 'গণপ্রজাতন্ত্রী'],
  ['miKvi', 'সরকার'],
  ['wkÿv', 'শিক্ষা'],
  ['Kg©', 'কর্ম'],
  ['c~e©', 'পূর্ব'],
  ['AvšÍR©vwZK', 'আন্তর্জাতিক'],
  ['†KvU©', 'কোর্ট'],
  ['wKš‘', 'কিন্তু'],
  ['¯^vaxb', 'স্বাধীন'],
  ['weÁvb', 'বিজ্ঞান'],
  ['cÖkœ', 'প্রশ্ন'],
  ['wek¦', 'বিশ্ব'],
  ['AvZ¥v', 'আত্মা'],
  ['gyw³hy×', 'মুক্তিযুদ্ধ'],
  ['cÖwZôvb', 'প্রতিষ্ঠান'],
  ['wbðq', `নিশ্চ${YA}`],
  ['¯’vb', 'স্থান'],
  ['‡`L', 'দেখ'],
  ['‰bwZK', 'নৈতিক'],
  ['†MŠi', 'গৌর'],
  ['Pvu`', 'চাঁদ'],
  ['K…wl', 'কৃষি'],
  ['ü`q', `হৃদ${YA}`],
  ['¸iæ', 'গুরু'],
  ['iƒc', 'রূপ'],
  ['ïay', 'শুধু'],
  ['eo', `ব${RRA}`],
  ['K‡g©', 'কর্মে'],
  ['Kvh©', 'কার্য'],
  ['i¨vc', 'র\u200d্যাপ'],
  ['A¨vcj', 'অ্যাপল'],
  ['1971 mvj|', '১৯৭১ সাল।'],
  ['ÒevsjvÓ', '“বাংলা”'],
];

describe('Bijoy to Unicode', () => {
  it.each(PAIRS)('%s → %s', (bijoy, uni) => {
    expect(bijoyToUnicode(bijoy)).toBe(uni);
  });

  it('accepts Windows-1252 symbols that arrive as C1 control characters', () => {
    // ‡ (0x87) decoded as Latin-1 becomes U+0087.
    expect(bijoyToUnicode('evsjv\u0087`k')).toBe('বাংলাদেশ');
  });

  it('keeps line breaks, spaces and characters it does not know', () => {
    expect(bijoyToUnicode('Avwg\n\tfvZ LvB @ #')).toBe('আমি\n\tভাত খাই @ #');
  });
});

describe('Unicode to Bijoy', () => {
  it.each(PAIRS.filter(([b]) => !['wkÿv', 'AvšÍR©vwZK', 'A¨vcj'].includes(b)))(
    '%s ← %s',
    (bijoy, uni) => {
      // Bijoy has two codes for ে (†, ‡) and several for ব-ফলা; the converter writes ‡ and ¡.
      expect(unicodeToBijoy(uni)).toBe(bijoy.replace(/†/g, '‡').replace(/¦/g, '¡'));
    },
  );

  it('uses the standard codes where Bijoy has more than one', () => {
    expect(unicodeToBijoy('শিক্ষা')).toBe('wkÿv');
    expect(unicodeToBijoy('আন্তর্জাতিক')).toBe('Avš—R©vwZK');
  });

  it('accepts ো and ড় written as two characters', () => {
    expect(unicodeToBijoy('সে\u09beনা')).toBe('†mvbv'.replace('†', '‡'));
    expect(unicodeToBijoy('ব\u09a1\u09bc')).toBe('eo');
  });

  it('writes conjuncts with no Bijoy form with a visible hasanta', () => {
    expect(unicodeToBijoy('ক্চ')).toBe('K&P');
    expect(bijoyToUnicode('K&P')).toBe('ক্\u200cচ');
  });
});

describe('round trip', () => {
  const words = [
    'আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।',
    'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',
    'প্রধানমন্ত্রী, মন্ত্রণালয়, কার্যালয়',
    'বৈশাখ, কৌশল, পৌষ, ঐতিহ্য, ঔষধ',
    'স্বাধীনতা, মুক্তিযুদ্ধ, বিজ্ঞান, বিশ্ববিদ্যালয়',
    'অর্থনীতি, ধর্ম, পূর্ব, শিক্ষার্থী, কর্মকর্তা',
    'স্কুল, স্ত্রী, রাষ্ট্র, উদ্ভিদ, সন্ধ্যা',
    'চট্টগ্রাম, খুলনা, রাজশাহী, সিলেট, রংপুর, ময়মনসিংহ',
  ];
  it.each(words)('%s', (text) => {
    expect(bijoyToUnicode(unicodeToBijoy(text))).toBe(text.normalize('NFC'));
  });
});

describe('detection', () => {
  it('recognises Bijoy text but not English or Unicode Bangla', () => {
    expect(looksLikeBijoy('Avgvi †mvbvi evsjv')).toBe(true);
    expect(looksLikeBijoy('আমার সোনার বাংলা')).toBe(false);
    expect(looksLikeBijoy('Hello world, how are you?')).toBe(false);
  });
});

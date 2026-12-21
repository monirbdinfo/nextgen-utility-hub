/**
 * Bijoy ⇄ Unicode conversion for Bangla text.
 *
 * "Bijoy" text is written for ASCII-encoded fonts such as SutonnyMJ: each Latin or Windows-1252
 * character is drawn as a Bangla letter, vowel sign or conjunct. Unicode text stores the real
 * Bangla characters. Two differences need more than a character table:
 *
 * - Visual order. Bijoy stores the vowel signs ি ে ৈ before the consonant (where they are
 *   drawn) and the reph (র্ above a letter) after it. Unicode stores both in spoken order: the
 *   reph before the consonant cluster and every vowel sign after it. ো and ৌ are written in
 *   Bijoy as ে … া and ে … ৗ around the consonant.
 * - Conjuncts. Many conjuncts have their own Bijoy code (e.g. `³` = ক্ত). The rest are written
 *   as a half form or a sign after the consonant (e.g. `Ö` = ্র, `¨` = ্য), and conjuncts with
 *   no Bijoy form are written with a visible hasanta (`&`).
 *
 * The tables cover the SutonnyMJ layout used by Bijoy; a character that is not in them is
 * kept as it is, so nothing is silently lost.
 */

const ZWJ = '\u200d';
const HASANTA = '\u09cd';
const REPH = `র${HASANTA}`;
/** Private-use markers used only during conversion. */
const M_REPH = '\ue000';
const M_I = '\ue001'; // ি
const M_E = '\ue002'; // ে
const M_AI = '\ue003'; // ৈ

/** Windows-1252 characters for bytes 0x80–0x9F, in case text was decoded as Latin-1. */
const C1_TO_CP1252: Readonly<Record<string, string>> = {
  '\u0080': '€',
  '\u0082': '‚',
  '\u0083': 'ƒ',
  '\u0084': '„',
  '\u0085': '…',
  '\u0086': '†',
  '\u0087': '‡',
  '\u0088': 'ˆ',
  '\u0089': '‰',
  '\u008a': 'Š',
  '\u008b': '‹',
  '\u008c': 'Œ',
  '\u008e': 'Ž',
  '\u0091': '‘',
  '\u0092': '’',
  '\u0093': '“',
  '\u0094': '”',
  '\u0095': '•',
  '\u0096': '–',
  '\u0097': '—',
  '\u0098': '˜',
  '\u0099': '™',
  '\u009a': 'š',
  '\u009b': '›',
  '\u009c': 'œ',
  '\u009e': 'ž',
  '\u009f': 'Ÿ',
};

/** Bijoy (SutonnyMJ) character → Unicode. Vowel signs drawn before the consonant use markers. */
// prettier-ignore
const BIJOY_TO_UNI: Readonly<Record<string, string>> = {
  // Digits and punctuation
  '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
  '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
  '|': '।', 'Ô': '‘', 'Õ': '’', 'Ò': '“', 'Ó': '”', 'Ñ': '–',
  // Independent vowels (আ is "Av", handled separately)
  'A': 'অ', 'B': 'ই', 'C': 'ঈ', 'D': 'উ', 'E': 'ঊ', 'F': 'ঋ',
  'G': 'এ', 'H': 'ঐ', 'I': 'ও', 'J': 'ঔ',
  // Consonants
  'K': 'ক', 'L': 'খ', 'M': 'গ', 'N': 'ঘ', 'O': 'ঙ', 'P': 'চ', 'Q': 'ছ', 'R': 'জ',
  'S': 'ঝ', 'T': 'ঞ', 'U': 'ট', 'V': 'ঠ', 'W': 'ড', 'X': 'ঢ', 'Y': 'ণ', 'Z': 'ত',
  '_': 'থ', '`': 'দ', 'a': 'ধ', 'b': 'ন', 'c': 'প', 'd': 'ফ', 'e': 'ব', 'f': 'ভ',
  'g': 'ম', 'h': 'য', 'i': 'র', 'j': 'ল', 'k': 'শ', 'l': 'ষ', 'm': 'স', 'n': 'হ',
  'o': '\u09dc', 'p': '\u09dd', 'q': '\u09df', 'r': 'ৎ', // ড় ঢ় য় ৎ
  // Signs
  's': 'ং', 't': 'ঃ', 'u': 'ঁ',
  // Vowel signs after the consonant
  'v': 'া', 'x': 'ী', 'y': 'ু', 'z': 'ু', 'æ': 'ু', '~': 'ূ', 'ƒ': 'ূ',
  '…': 'ৃ', '„': 'ৃ', 'Š': 'ৗ',
  // Vowel signs before the consonant, and the reph after it (reordered later)
  'w': M_I, '†': M_E, '‡': M_E, 'ˆ': M_AI, '‰': M_AI, '©': M_REPH,
  // Hasanta and signs that join the previous consonant (phala)
  '&': `${HASANTA}\u200c`,
  '¨': `${HASANTA}য`, 'Ö': `${HASANTA}র`, 'ª': `${HASANTA}র`, '«': `${HASANTA}র`,
  '^': `${HASANTA}ব`, 'Ÿ': `${HASANTA}ব`, '¡': `${HASANTA}ব`, '¦': `${HASANTA}ব`,
  '¥': `${HASANTA}ম`, '§': `${HASANTA}ম`, 'œ': `${HASANTA}ন`,
  '¬': `${HASANTA}ল`, 'ø': `${HASANTA}ল`, 'ú': `${HASANTA}প`,
  '‹': `${HASANTA}ক`, 'Œ': `${HASANTA}ক${HASANTA}র`,
  '—': `${HASANTA}ত`, 'Í': `${HASANTA}ত`, '‘': `${HASANTA}তু`, '¿': `${HASANTA}ত${HASANTA}র`,
  '’': `${HASANTA}থ`, '¢': `${HASANTA}ভ`, '£': `${HASANTA}ভ${HASANTA}র`,
  // Half forms that join the next consonant
  '¯': `স${HASANTA}`, '®': `ষ${HASANTA}`, 'š': `ন${HASANTA}`, '›': `ন${HASANTA}`,
  '¤': `ম${HASANTA}`, '“': `চ${HASANTA}`, '”': `চ${HASANTA}`, '•': `ঙ${HASANTA}`,
  '˜': `দ${HASANTA}`, '™': `দ${HASANTA}`,
  // Conjuncts with their own code
  '°': 'ক্ক', '±': 'ক্ট', '³': 'ক্ত', 'µ': 'ক্র', '¶': 'ক্ষ', 'ÿ': 'ক্ষ', '·': 'ক্স',
  '¸': 'গু', '»': 'গ্ধ', '¼': 'ঙ্ক', '½': 'ঙ্গ', '¾': 'জ্জ', 'À': 'জ্ঝ', 'Á': 'জ্ঞ',
  'Â': 'ঞ্চ', 'Ã': 'ঞ্ছ', 'Ä': 'ঞ্জ', 'Å': 'ঞ্ঝ', 'Æ': 'ট্ট', 'Ç': 'ড্ড', 'È': 'ণ্ট',
  'É': 'ণ্ঠ', 'Ê': 'ণ্ড', 'Ë': 'ত্ত', 'Ì': 'ত্থ', 'Î': 'ত্র', 'Ï': 'দ্দ', '×': 'দ্ধ',
  'Ø': 'দ্ব', 'Ù': 'দ্ম', 'Ú': 'ন্ঠ', 'Û': 'ন্ড', 'Ü': 'ন্ধ', 'Ý': 'ন্স', 'Þ': 'প্ট',
  'ß': 'প্ত', 'à': 'প্প', 'á': 'প্স', 'â': 'ব্জ', 'ã': 'ব্দ', 'ä': 'ব্ধ', 'å': 'ভ্র',
  'ç': 'ম্ফ', 'é': 'ল্ক', 'ê': 'ল্গ', 'ë': 'ল্ট', 'ì': 'ল্ড', 'í': 'ল্প', 'î': 'ল্ফ',
  'ï': 'শু', 'ð': 'শ্চ', 'ñ': 'শ্ছ', 'ò': 'ষ্ণ', 'ó': 'ষ্ট', 'ô': 'ষ্ঠ', 'õ': 'ষ্ফ',
  '÷': 'স্খ', 'ù': 'স্ফ', 'û': 'হু', 'ü': 'হৃ', 'ý': 'হ্ন', 'þ': 'হ্ম',
};

const CONSONANT = /[\u0995-\u09a8\u09aa-\u09b0\u09b2\u09b6-\u09b9\u09dc\u09dd\u09df]/;
const isConsonant = (c: string | undefined): boolean => !!c && CONSONANT.test(c);

/**
 * End index (exclusive) of the consonant cluster that starts at `i`: an optional reph, a
 * consonant, then any number of hasanta + consonant (also র + ZWJ + hasanta + য). Returns `i`
 * when no consonant starts there.
 */
function clusterEnd(s: string, i: number): number {
  let j = i;
  if (s.startsWith(REPH, j) && isConsonant(s[j + 2])) j += 2;
  if (!isConsonant(s[j])) return i;
  j += 1;
  for (;;) {
    if (s[j] === HASANTA && isConsonant(s[j + 1])) j += 2;
    else if (s[j] === ZWJ && s[j + 1] === HASANTA && isConsonant(s[j + 2])) j += 3;
    else return j;
  }
}

/** Converts Bijoy (SutonnyMJ) text to Unicode Bangla. */
export function bijoyToUnicode(input: string): string {
  // 1. Characters. Text pasted from Word arrives as Windows-1252 symbols; C1 controls are the
  //    same bytes decoded as Latin-1.
  let s = '';
  const text = input.replace(/[\u0080-\u009f]/g, (c) => C1_TO_CP1252[c] ?? c);
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    const next = text[i + 1];
    if (c === 'A' && next === 'v') {
      s += 'আ';
      i++;
    } else if (c === 'i' && next === '¨') {
      s += `র${ZWJ}${HASANTA}য`; // র + য-ফলা, not reph + য
      i++;
    } else s += BIJOY_TO_UNI[c] ?? c;
  }

  // A half form followed by a joining sign (e.g. "š" ন্ + "¿" ্ত্র) gives one hasanta.
  s = s.replaceAll(HASANTA + HASANTA, HASANTA);

  // 2. Reph: Bijoy writes it after the cluster; Unicode puts র্ before it.
  for (let i = s.indexOf(M_REPH); i !== -1; i = s.indexOf(M_REPH)) {
    let start = i;
    if (isConsonant(s[i - 1])) {
      start = i - 1;
      while (s[start - 1] === HASANTA && isConsonant(s[start - 2])) start -= 2;
    }
    s = s.slice(0, start) + REPH + s.slice(start, i) + s.slice(i + 1);
  }

  // 3. ি ে ৈ: Bijoy writes them before the cluster; Unicode after it.
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c !== M_I && c !== M_E && c !== M_AI) {
      out += c;
      continue;
    }
    const sign = c === M_I ? 'ি' : c === M_E ? 'ে' : 'ৈ';
    const end = clusterEnd(s, i + 1);
    out += s.slice(i + 1, end) + sign;
    i = end - 1;
  }

  // 4. ো = ে + া and ৌ = ে + ৗ. The result is in NFC, the normal form recommended for the web
  //    (in NFC, ড় ঢ় য় are written as ড ঢ য + nukta).
  return out
    .replace(/ে([ঁ]?)া/g, 'ো$1')
    .replace(/ে([ঁ]?)ৗ/g, 'ৌ$1')
    .normalize('NFC');
}

// ---------------------------------------------------------------- Unicode → Bijoy

/** Conjuncts and consonant + vowel sign pairs with their own Bijoy form. */
// prettier-ignore
const UNI_CLUSTERS: ReadonlyArray<readonly [string, string]> = [
  ['ঙ্ক্ষ', '•¶'], ['ন্ত্র', 'š¿'], ['স্ত্র', '¯¿'], ['স্ক্র', '¯Œ'], ['ক্ষ্ম', 'ÿ¥'],
  ['ক্ক', '°'], ['ক্ট', '±'], ['ক্ত', '³'], ['ক্র', 'µ'], ['ক্ষ', 'ÿ'], ['ক্স', '·'],
  ['গ্ধ', '»'], ['ঙ্ক', '¼'], ['ঙ্গ', '½'], ['ঙ্খ', '•L'], ['ঙ্ঘ', '•N'],
  ['চ্চ', '”P'], ['চ্ছ', '”Q'], ['জ্জ', '¾'], ['জ্ঝ', 'À'], ['জ্ঞ', 'Á'],
  ['ঞ্চ', 'Â'], ['ঞ্ছ', 'Ã'], ['ঞ্জ', 'Ä'], ['ঞ্ঝ', 'Å'], ['ট্ট', 'Æ'], ['ড্ড', 'Ç'],
  ['ণ্ট', 'È'], ['ণ্ঠ', 'É'], ['ণ্ড', 'Ê'], ['ত্ত', 'Ë'], ['ত্থ', 'Ì'], ['ত্র', 'Î'],
  ['দ্দ', 'Ï'], ['দ্ধ', '×'], ['দ্ব', 'Ø'], ['দ্ম', 'Ù'], ['দ্ভ', '™¢'],
  ['ন্ত', 'š—'], ['ন্থ', 'š’'], ['ন্দ', '›`'], ['ন্ট', '›U'], ['ন্ঠ', 'Ú'], ['ন্ড', 'Û'],
  ['ন্ধ', 'Ü'], ['ন্স', 'Ý'], ['প্ট', 'Þ'], ['প্ত', 'ß'], ['প্প', 'à'], ['প্স', 'á'],
  ['ব্জ', 'â'], ['ব্দ', 'ã'], ['ব্ধ', 'ä'], ['ভ্র', 'å'],
  ['ম্প', '¤ú'], ['ম্ফ', 'ç'], ['ম্ব', '¤^'], ['ম্ভ', '¤¢'], ['ম্ম', '¤§'], ['ম্ল', '¤ø'],
  ['ল্ক', 'é'], ['ল্গ', 'ê'], ['ল্ট', 'ë'], ['ল্ড', 'ì'], ['ল্প', 'í'], ['ল্ফ', 'î'],
  ['শ্চ', 'ð'], ['শ্ছ', 'ñ'], ['ষ্ক', '®‹'], ['ষ্ণ', 'ò'], ['ষ্ট', 'ó'], ['ষ্ঠ', 'ô'],
  ['ষ্প', '®ú'], ['ষ্ফ', 'õ'], ['ষ্ম', '®§'],
  ['স্ক', '¯‹'], ['স্খ', '÷'], ['স্ত', '¯—'], ['স্থ', '¯’'], ['স্ন', '¯œ'], ['স্প', '¯ú'],
  ['স্ফ', 'ù'], ['স্ব', '¯^'], ['স্ম', '¯§'], ['স্ল', '¯ø'], ['হ্ন', 'ý'], ['হ্ম', 'þ'],
];
const UNI_CLUSTER_MAP = new Map(UNI_CLUSTERS);
const MAX_CLUSTER = Math.max(...UNI_CLUSTERS.map(([u]) => u.length));

/** Consonant + vowel sign shapes with their own Bijoy code. */
// prettier-ignore
const UNI_LIGATURES: Readonly<Record<string, string>> = {
  'গু': '¸', 'শু': 'ï', 'হু': 'û', 'হৃ': 'ü', 'রু': 'iæ', 'রূ': 'iƒ',
  'ন্তু': 'š‘',
};

/** Signs written after a consonant for hasanta + consonant (phala forms). */
// prettier-ignore
const PHALA: Readonly<Record<string, string>> = {
  'য': '¨', 'র': 'Ö', 'ব': '¡', 'ম': '¥', 'ন': 'œ', 'ল': 'ø',
};

/** Unicode → Bijoy for single characters; built from the Bijoy table, first entry wins. */
const UNI_TO_BIJOY: Readonly<Record<string, string>> = (() => {
  const map: Record<string, string> = {};
  for (const [b, u] of Object.entries(BIJOY_TO_UNI))
    if ([...u].length === 1 && !/[\ue000-\ue003]/.test(u) && !(u in map)) map[u] = b;
  // Preferred codes where the table has more than one.
  Object.assign(map, { 'ু': 'y', 'ূ': '~', 'ৃ': '…', '–': 'Ñ', আ: 'Av', '্': '&' });
  return map;
})();

const PRE_SIGNS: Readonly<Record<string, [string, string]>> = {
  'ি': ['w', ''],
  'ে': ['‡', ''],
  'ৈ': ['‰', ''],
  'ো': ['‡', 'v'],
  'ৌ': ['‡', 'Š'],
};

/** Bijoy for a consonant cluster without reph, e.g. "ন্ত্র" → "š¿". */
function clusterToBijoy(cluster: string): string {
  let out = '';
  let i = 0;
  while (i < cluster.length) {
    let matched = false;
    for (let len = Math.min(MAX_CLUSTER, cluster.length - i); len >= 3; len--) {
      const code = UNI_CLUSTER_MAP.get(cluster.slice(i, i + len));
      if (code) {
        out += code;
        i += len;
        matched = true;
        break;
      }
    }
    if (matched) continue;
    const c = cluster[i]!;
    if (c === ZWJ && cluster.startsWith(`${ZWJ}${HASANTA}য`, i)) {
      out += '¨'; // র‍্য: র + য-ফলা
      i += 3;
    } else if (c === HASANTA && isConsonant(cluster[i + 1])) {
      const next = cluster[i + 1]!;
      // Phala forms, else a visible hasanta before the consonant.
      out += PHALA[next] ?? `&${UNI_TO_BIJOY[next] ?? next}`;
      i += 2;
    } else {
      out += UNI_TO_BIJOY[c] ?? c;
      i += 1;
    }
  }
  return out;
}

/** Converts Unicode Bangla text to Bijoy (SutonnyMJ) text. */
export function unicodeToBijoy(input: string): string {
  // Unify vowel sign and nukta spellings: ো ৌ written as two signs, ড় ঢ় য় as letter + nukta.
  const s = input
    .replace(/ে\u09be/g, 'ো')
    .replace(/ে\u09d7/g, 'ৌ')
    .replace(/\u09a1\u09bc/g, '\u09dc')
    .replace(/\u09a2\u09bc/g, '\u09dd')
    .replace(/\u09af\u09bc/g, '\u09df');
  let out = '';
  let i = 0;
  while (i < s.length) {
    const end = clusterEnd(s, i);
    if (end === i) {
      // Not a consonant: copy the character's Bijoy form.
      const c = s[i]!;
      if (c === HASANTA) out += '&';
      else if (c !== '\u200c') out += UNI_TO_BIJOY[c] ?? c;
      i += 1;
      continue;
    }
    let cluster = s.slice(i, end);
    let reph = false;
    if (cluster.startsWith(REPH) && cluster.length > 2) {
      reph = true;
      cluster = cluster.slice(2);
    }
    i = end;
    const sign = s[i];
    const pre = sign ? PRE_SIGNS[sign] : undefined;
    if (pre) i += 1;
    // Consonant + vowel sign shapes (গু, হৃ, ন্তু …), only without a reph.
    const lig = !reph && sign && !pre ? UNI_LIGATURES[cluster + sign] : undefined;
    if (lig) {
      out += lig;
      i += 1;
      continue;
    }
    out += (pre?.[0] ?? '') + clusterToBijoy(cluster) + (reph ? '©' : '') + (pre?.[1] ?? '');
  }
  return out;
}

/** Rough check: does the text look like Bijoy (ASCII Bangla) rather than English or Unicode? */
export function looksLikeBijoy(text: string): boolean {
  if (/[\u0980-\u09ff]/.test(text)) return false;
  // Bijoy uses Windows-1252 symbols and unusual letter pairs such as "Av", "‡", "©".
  const marks = text.match(/[\u0080-\u00ff\u0152-\u0192\u02c6-\u02dc\u2013-\u2122]|Av|wK|‡/g);
  return !!marks && marks.length >= Math.max(1, text.trim().length / 40);
}

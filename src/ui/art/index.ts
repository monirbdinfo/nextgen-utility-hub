import { fromLocalDate } from '../../calc/dates';
import type { Lang } from '../../registry';
import { ageHeroArt } from './ageHero';
import {
  bijoyHeroArt,
  cleanHeroArt,
  dateFormatHeroArt,
  digitHeroArt,
  takaHeroArt,
} from './banglaHeroes';
import { compressHeroArt } from './compressHero';
import {
  bandwidthHeroArt,
  dateDifferenceHeroArt,
  emiHeroArt,
  landHeroArt,
  unitHeroArt,
} from './generalHeroes';
import { numberHeroArt } from './numberHero';
import { photoHeroArt } from './photoHero';
import { qrHeroArt } from './qrHero';

/** Decorative header illustration for each redesigned tool page, by registry id. */
export const HERO_ART: Readonly<Record<string, (lang: Lang) => SVGElement>> = {
  'age-calculator': (lang) => ageHeroArt(lang, fromLocalDate(new Date())),
  'date-difference': dateDifferenceHeroArt,
  'emi-calculator': emiHeroArt,
  'bandwidth-calculator': bandwidthHeroArt,
  'unit-converter': unitHeroArt,
  'land-converter': landHeroArt,
  'number-to-words-bn': numberHeroArt,
  'digit-converter': digitHeroArt,
  'taka-in-words': takaHeroArt,
  'date-formatter': dateFormatHeroArt,
  'unicode-cleaner': cleanHeroArt,
  'bijoy-unicode-converter': bijoyHeroArt,
  'job-photo-resizer': photoHeroArt,
  'qr-code-generator': qrHeroArt,
  'image-compressor': compressHeroArt,
};

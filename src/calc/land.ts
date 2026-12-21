import { toEnglishDigits } from './digits';
import { fail, ok, type Result } from './result';

/**
 * Land area units used in Bangladesh, as square feet per unit.
 *
 * Standard values used by the land offices and in deeds:
 * - 1 acre (একর) = 43,560 sq ft = 100 decimals (শতাংশ / শতক)
 * - 1 decimal = 435.6 sq ft = 100 ojutangsho (অযুতাংশ)
 * - 1 katha (কাঠা) = 720 sq ft = 16 chhatak (ছটাক); 1 chhatak = 45 sq ft
 * - 1 bigha (বিঘা) = 20 katha = 14,400 sq ft (about 33 decimals; 33.0579 exactly)
 * - metric: 1 ft = 0.3048 m exactly, so 1 sq m = 10.7639… sq ft; 1 hectare = 10,000 sq m
 *
 * Regional units such as gonda, kani or kear differ between districts and are not included.
 */
export const LAND_UNITS = {
  decimal: 435.6,
  katha: 720,
  bigha: 14_400,
  acre: 43_560,
  chhatak: 45,
  ojutangsho: 4.356,
  sqft: 1,
  sqyd: 9,
  sqm: 1 / 0.09290304,
  hectare: 10_000 / 0.09290304,
} as const;

export type LandUnit = keyof typeof LAND_UNITS;
export const LAND_UNIT_IDS = Object.keys(LAND_UNITS) as LandUnit[];

export function isLandUnit(value: string): value is LandUnit {
  return value in LAND_UNITS;
}

/** Largest accepted amount in square feet (about 230 million acres): keeps results readable. */
export const MAX_SQFT = 1e13;

export type LandError = 'empty' | 'invalid' | 'negative' | 'too-large';

/** Parses an amount typed with English or Bangla digits, commas and an optional decimal point. */
export function parseLandAmount(text: string): Result<number, LandError> {
  const s = toEnglishDigits(text).replace(/[,\s]/g, '');
  if (!s) return fail('empty');
  if (s.startsWith('-')) return fail('negative');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) return fail('invalid');
  return ok(Number(s));
}

/** The area in every unit. */
export function convertLand(
  amount: number,
  from: LandUnit,
): Result<Record<LandUnit, number>, LandError> {
  if (!Number.isFinite(amount)) return fail('invalid');
  if (amount < 0) return fail('negative');
  const sqft = amount * LAND_UNITS[from];
  if (sqft > MAX_SQFT) return fail('too-large');
  const out = {} as Record<LandUnit, number>;
  for (const id of LAND_UNIT_IDS) out[id] = sqft / LAND_UNITS[id];
  // The source unit keeps the exact typed amount (no floating-point round trip).
  out[from] = amount;
  return ok(out);
}

export interface BighaBreakdown {
  bigha: number;
  katha: number;
  chhatak: number;
  /** What is left below one chhatak, in square feet (rounded to 2 decimals). */
  sqft: number;
}

/** Splits an area into whole bigha, katha and chhatak, and the remaining square feet. */
export function bighaBreakdown(sqft: number): BighaBreakdown {
  // Round to 1/100 sq ft first so values such as 0.9999999 sq ft do not leak through.
  let rest = Math.round(sqft * 100) / 100;
  const bigha = Math.floor(rest / LAND_UNITS.bigha + 1e-9);
  rest -= bigha * LAND_UNITS.bigha;
  const katha = Math.floor(rest / LAND_UNITS.katha + 1e-9);
  rest -= katha * LAND_UNITS.katha;
  const chhatak = Math.floor(rest / LAND_UNITS.chhatak + 1e-9);
  rest -= chhatak * LAND_UNITS.chhatak;
  return { bigha, katha, chhatak, sqft: Math.max(0, Math.round(rest * 100) / 100) };
}

/**
 * Formats an area for display: up to `maxDecimals` decimals without trailing zeros, with
 * South-Asian grouping (1,23,456.78). Very small non-zero values use more decimals so they do
 * not show as 0.
 */
export function formatArea(x: number, maxDecimals = 4): string {
  if (x === 0) return '0';
  let decimals = maxDecimals;
  while (decimals < 10 && Number(x.toFixed(decimals)) === 0) decimals++;
  const fixed = x.toFixed(decimals).replace(/\.?0+$/, '');
  const [int = '0', frac] = fixed.split('.');
  const grouped =
    int.length > 3
      ? `${int.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${int.slice(-3)}`
      : int;
  return frac ? `${grouped}.${frac}` : grouped;
}

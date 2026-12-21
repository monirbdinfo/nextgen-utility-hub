import { describe, expect, it } from 'vitest';
import {
  LAND_UNIT_IDS,
  bighaBreakdown,
  convertLand,
  formatArea,
  parseLandAmount,
} from '../../src/calc/land';

const conv = (amount: number, from: Parameters<typeof convertLand>[1]) => {
  const r = convertLand(amount, from);
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe('land units', () => {
  it('uses the standard Bangladesh relations', () => {
    expect(conv(1, 'acre').decimal).toBeCloseTo(100, 10);
    expect(conv(1, 'decimal').sqft).toBeCloseTo(435.6, 10);
    expect(conv(1, 'decimal').ojutangsho).toBeCloseTo(100, 10);
    expect(conv(1, 'katha').sqft).toBe(720);
    expect(conv(1, 'katha').chhatak).toBeCloseTo(16, 10);
    expect(conv(1, 'bigha').katha).toBeCloseTo(20, 10);
    expect(conv(1, 'bigha').decimal).toBeCloseTo(33.0579, 4);
    expect(conv(1, 'katha').decimal).toBeCloseTo(1.6529, 4);
    expect(conv(1, 'sqyd').sqft).toBe(9);
  });

  it('converts metric units exactly from the foot', () => {
    expect(conv(1, 'sqm').sqft).toBeCloseTo(10.7639104, 7);
    expect(conv(1, 'hectare').sqm).toBeCloseTo(10_000, 6);
    expect(conv(1, 'hectare').acre).toBeCloseTo(2.4710538, 6);
    expect(conv(1, 'acre').sqm).toBeCloseTo(4046.8564224, 6);
  });

  it('keeps the typed amount for the source unit and returns every unit', () => {
    const r = conv(5.5, 'katha');
    expect(r.katha).toBe(5.5);
    expect(Object.keys(r).sort()).toEqual([...LAND_UNIT_IDS].sort());
  });

  it('rejects negative, non-finite and huge values', () => {
    expect(convertLand(-1, 'acre')).toEqual({ ok: false, error: 'negative' });
    expect(convertLand(Number.NaN, 'acre')).toEqual({ ok: false, error: 'invalid' });
    expect(convertLand(1e12, 'acre')).toEqual({ ok: false, error: 'too-large' });
  });
});

describe('parsing amounts', () => {
  it('accepts English and Bangla digits, commas and decimals', () => {
    expect(parseLandAmount('1,250.5')).toEqual({ ok: true, value: 1250.5 });
    expect(parseLandAmount('৩৩')).toEqual({ ok: true, value: 33 });
    expect(parseLandAmount('০.৫')).toEqual({ ok: true, value: 0.5 });
    expect(parseLandAmount('.25')).toEqual({ ok: true, value: 0.25 });
    expect(parseLandAmount(' 7 ')).toEqual({ ok: true, value: 7 });
  });

  it('reports what is wrong', () => {
    expect(parseLandAmount('')).toEqual({ ok: false, error: 'empty' });
    expect(parseLandAmount('-3')).toEqual({ ok: false, error: 'negative' });
    expect(parseLandAmount('3 katha')).toEqual({ ok: false, error: 'invalid' });
    expect(parseLandAmount('1.2.3')).toEqual({ ok: false, error: 'invalid' });
  });
});

describe('bigha – katha – chhatak breakdown', () => {
  it('splits an area into whole units and the rest in square feet', () => {
    expect(bighaBreakdown(14_400 * 2 + 720 * 3 + 45 * 5 + 10)).toEqual({
      bigha: 2,
      katha: 3,
      chhatak: 5,
      sqft: 10,
    });
  });

  it('is exact for one acre (100 decimals)', () => {
    // 43,560 sq ft = 3 bigha (43,200) + 0 katha + 8 chhatak (360).
    expect(bighaBreakdown(43_560)).toEqual({ bigha: 3, katha: 0, chhatak: 8, sqft: 0 });
  });

  it('does not lose whole units to floating-point error', () => {
    expect(bighaBreakdown(conv(1, 'bigha').sqft)).toEqual({
      bigha: 1,
      katha: 0,
      chhatak: 0,
      sqft: 0,
    });
    expect(bighaBreakdown(conv(20, 'katha').sqft).bigha).toBe(1);
  });
});

describe('formatting', () => {
  it('trims trailing zeros and groups South-Asian style', () => {
    expect(formatArea(0)).toBe('0');
    expect(formatArea(100)).toBe('100');
    expect(formatArea(33.05785123)).toBe('33.0579');
    expect(formatArea(1234567.5)).toBe('12,34,567.5');
  });

  it('shows small non-zero values instead of 0', () => {
    expect(formatArea(0.00002)).toBe('0.00002');
  });
});

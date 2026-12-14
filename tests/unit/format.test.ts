import { describe, expect, it } from 'vitest';
import { formatCents, parseCents, percentOf } from '../../src/lib/format/money';
import { formatSize, parseLengthMm } from '../../src/lib/format/measure';
import { formatDayLong, formatRelativeDay } from '../../src/lib/format/date';

describe('money', () => {
  it('formats cents with Italian separators, also for 4 digits', () => {
    expect(formatCents(123450)).toBe('€ 1.234,50');
    expect(formatCents(123456789)).toBe('€ 1.234.567,89');
    expect(formatCents(5)).toBe('€ 0,05');
    expect(formatCents(0)).toBe('€ 0,00');
  });
  it('parses what people type', () => {
    expect(parseCents('1.234,50')).toBe(123450);
    expect(parseCents('€ 80')).toBe(8000);
    expect(parseCents('12,5')).toBe(1250);
    expect(parseCents('abc')).toBeNull();
  });
  it('rounds VAT half up', () => {
    expect(percentOf(10000, 2200)).toBe(2200);
    expect(percentOf(1, 5000)).toBe(1);
    expect(percentOf(999, 2200)).toBe(220);
  });
});

describe('measures', () => {
  it('formats a size', () => {
    expect(formatSize(1200, 1450)).toBe('1.200 × 1.450 mm');
  });
  it('reads lengths in any unit', () => {
    expect(parseLengthMm('120 cm')).toBe(1200);
    expect(parseLengthMm('1,2 m')).toBe(1200);
    expect(parseLengthMm('1200')).toBe(1200);
    expect(parseLengthMm('1.200 mm')).toBe(1200);
    expect(parseLengthMm('boh')).toBeNull();
  });
});

describe('dates', () => {
  it('says the day the way he does', () => {
    expect(formatDayLong(new Date(2026, 11, 14))).toBe('Lunedì 14 dicembre');
    const now = new Date(2026, 11, 14);
    expect(formatRelativeDay(new Date(2026, 11, 15), now)).toBe('domani');
    expect(formatRelativeDay(new Date(2026, 11, 17), now)).toBe('giovedì 17');
  });
});

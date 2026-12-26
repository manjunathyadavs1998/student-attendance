import { describe, expect, it } from 'vitest';
import { formatNumber, formatPercent } from './formatters';

describe('formatNumber', () => {
  it.each([
    [0, '0'],
    [999, '999'],
    [1240, '1,240'],
    [1234567, '1,234,567'],
  ] as const)('formats %s as %s', (value, expected) => {
    expect(formatNumber(value)).toBe(expected);
  });
});

describe('formatPercent', () => {
  it.each([
    [0, '0.0%'],
    [0.5, '0.5%'],
    [1, '1.0%'],
    [91.04, '91.0%'],
    [91.06, '91.1%'],
    [100, '100.0%'],
  ] as const)('formats %s percentage points as %s', (value, expected) => {
    expect(formatPercent(value)).toBe(expected);
  });
});

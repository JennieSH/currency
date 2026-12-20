import { describe, expect, it } from 'vitest';
import { evaluate, pressKey, type Key } from './expr';
import { formatAmount, formatDateTime, formatExpression } from './format';
import { convert } from './convert';

const type = (keys: string, start = '') => [...keys].reduce((e, k) => pressKey(e, k as Key), start);

describe('pressKey', () => {
  it('builds numbers', () => expect(type('1000')).toBe('1000'));
  it('drops leading zeros', () => expect(type('007')).toBe('7'));
  it('ignores an operator on an empty expression', () => expect(type('+')).toBe(''));
  it('lets the last operator win', () => expect(type('5+−×')).toBe('5×'));
  it('allows one decimal point per number', () => expect(type('1.2.3+4.5.')).toBe('1.23+4.5'));
  it('prefixes a bare decimal point with 0', () => expect(type('.5+.')).toBe('0.5+0.'));
  it('drops a dangling point before an operator', () => expect(type('5.+')).toBe('5+'));
  it('caps the digits of a number', () => expect(type('1234567890123456789')).toBe('123456789012345'));
});

describe('evaluate', () => {
  it('returns 0 for empty input', () => expect(evaluate('')).toBe(0));
  it('evaluates a plain number', () => expect(evaluate('1000')).toBe(1000));
  it('does × ÷ before + −', () => expect(evaluate('2+3×4−10÷5')).toBe(12));
  it('evaluates left to right within a level', () => expect(evaluate('100−10−5')).toBe(85));
  it('ignores a trailing operator', () => expect(evaluate('100+')).toBe(100));
  it('handles a trailing "0."', () => expect(evaluate('3×0.')).toBe(0));
  it('returns null on division by zero', () => expect(evaluate('5÷0+1')).toBeNull());
  it('handles decimals', () => expect(evaluate('0.1+0.2')).toBeCloseTo(0.3));
});

describe('formatAmount', () => {
  it('adds separators and trims zeros', () => expect(formatAmount(1274)).toBe('1,274'));
  it('keeps at most 2 decimals', () => expect(formatAmount(30731.9149)).toBe('30,731.91'));
  it('drops trailing zero decimals', () => expect(formatAmount(189.9)).toBe('189.9'));
  it('shows a dash for null', () => expect(formatAmount(null)).toBe('—'));
  it('keeps tiny values visible', () => expect(formatAmount(0.0000412)).toBe('0.0000412'));
  it('formats zero', () => expect(formatAmount(0)).toBe('0'));
  it('formats negatives', () => expect(formatAmount(-1234.5)).toBe('-1,234.5'));
});

describe('formatExpression', () => {
  it('groups each number', () => expect(formatExpression('1000+25000.5×3')).toBe('1,000+25,000.5×3'));
  it('keeps a trailing decimal point', () => expect(formatExpression('1000.')).toBe('1,000.'));
});

describe('convert', () => {
  const rates = { USD: 1, TWD: 32, JPY: 160 };
  it('converts through the base', () => expect(convert(3200, 'TWD', 'JPY', rates)).toBe(16000));
  it('returns the amount for the same currency', () => expect(convert(5, 'TWD', 'TWD', rates)).toBe(5));
  it('returns null for an unknown currency', () => expect(convert(5, 'TWD', 'XYZ', rates)).toBeNull());
});

describe('formatDateTime', () => {
  const local = (...a: [number, number, number, number, number]) => new Date(...a).getTime() / 1000;
  it('formats as YYYY-MM-DD HH:mm in local time', () => expect(formatDateTime(local(2026, 11, 20, 8, 2))).toBe('2026-12-20 08:02'));
  it('pads single digits', () => expect(formatDateTime(local(2027, 0, 5, 0, 0))).toBe('2027-01-05 00:00'));
});

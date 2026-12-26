import { describe, expect, it } from 'vitest';
import { fmtDual, toTwd } from '../src/lib/currency';

describe('幣別換算', () => {
  it('JPY → TWD 依設定匯率', () => {
    expect(toTwd(1000, 'JPY', 0.22)).toBeCloseTo(220, 6);
  });

  it('TWD 直接通過', () => {
    expect(toTwd(500, 'TWD', 0.22)).toBe(500);
  });

  it('匯率可調整（預設 0.22 之外）', () => {
    expect(toTwd(100, 'JPY', 0.25)).toBeCloseTo(25, 6);
  });

  it('雙幣別顯示格式', () => {
    expect(fmtDual(48404, 0.22)).toBe('¥48,404／NT$10,649');
  });
});
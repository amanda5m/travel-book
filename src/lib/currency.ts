import type { Expense, Trip } from '../types/models';

/** 依行程設定匯率換算成 TWD */
export function toTwd(amount: number, currency: 'JPY' | 'TWD', rate: number): number {
  return currency === 'TWD' ? amount : amount * rate;
}

export function expenseTwd(e: Expense, trip: Trip): number {
  return toTwd(e.amount, e.currency, trip.settings.exchangeRate);
}

export function fmtMoney(amount: number): string {
  return `NT$${Math.round(amount).toLocaleString('en-US')}`;
}

export function fmtJpy(amount: number): string {
  return `¥${Math.round(amount).toLocaleString('en-US')}`;
}

/** 兩幣別並列顯示，例如 ¥48,404／NT$10,649 */
export function fmtDual(jpy: number | null, rate: number): string {
  if (jpy == null) return '—';
  return `${fmtJpy(jpy)}／${fmtMoney(toTwd(jpy, 'JPY', rate))}`;
}
import type { ExpenseCategory, SpotCategory, TransportMode } from '../types/models';

export const MODE_LABEL: Record<TransportMode, string> = {
  plane: '飛機',
  train: '火車',
  metro: '地鐵',
  bus: '巴士',
  taxi: '計程車',
  walk: '步行',
  car: '自駕車',
  bike: '單車',
  ferry: '渡輪',
  other: '其他',
};

export const MODE_ICON: Record<TransportMode, string> = {
  plane: '✈️',
  train: '🚆',
  metro: '🚇',
  bus: '🚌',
  taxi: '🚕',
  walk: '🚶',
  car: '🚗',
  bike: '🚲',
  ferry: '⛴️',
  other: '🧭',
};

export const EXPENSE_CATEGORY_LABEL: Record<ExpenseCategory, string> = {
  food: '餐飲',
  stay: '住宿',
  ticket: '門票',
  souvenir: '伴手禮',
  transport: '交通',
  custom: '自訂',
};

export const ITEM_CATEGORY_LABEL: Record<'sight' | 'food' | 'shopping' | 'transfer' | 'rain' | 'other', string> = {
  sight: '景點',
  food: '美食',
  shopping: '購物',
  transfer: '移動',
  rain: '雨備',
  other: '其他',
};

export const SPOT_CATEGORY_LABEL: Record<SpotCategory, string> = {
  sight: '景點',
  food: '美食',
  shopping: '購物',
  backup: '備案',
};

export const BOOKING_LABEL: Record<'booked' | 'to-book' | 'unknown', string> = {
  booked: '已訂',
  'to-book': '待訂',
  unknown: '待確認',
};

export const BOOKING_COLOR: Record<'booked' | 'to-book' | 'unknown', string> = {
  booked: '#379680',
  'to-book': '#f0956b',
  unknown: '#8d8198',
};
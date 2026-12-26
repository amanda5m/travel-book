import type { ISODate } from '../types/models';

const DAY_MS = 86400000;

export function parseISO(d: ISODate): Date {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day);
}

export function toISO(d: Date): ISODate {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(d: ISODate, n: number): ISODate {
  const date = parseISO(d);
  date.setDate(date.getDate() + n);
  return toISO(date);
}

const WEEKDAYS_ZH = ['日', '一', '二', '三', '四', '五', '六'];

export function weekdayZh(d: ISODate): string {
  return WEEKDAYS_ZH[parseISO(d).getDay()];
}

/** 02/14 格式 */
export function fmtShort(d: ISODate): string {
  const date = parseISO(d);
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
}

export function fmtLong(d: ISODate): string {
  return `${fmtShort(d)}（${weekdayZh(d)}）`;
}

/** [start, end] 含兩端 */
export function rangeList(start: ISODate, end: ISODate): ISODate[] {
  const out: ISODate[] = [];
  let cur = start;
  while (cur <= end) {
    out.push(cur);
    cur = addDays(cur, 1);
  }
  return out;
}

export function coversDate(
  range: { start: ISODate; end: ISODate } | null,
  d: ISODate,
): boolean {
  if (!range) return true;
  return range.start <= d && d <= range.end;
}

export function overlaps(
  aStart: ISODate,
  aEnd: ISODate,
  bStart: ISODate,
  bEnd: ISODate,
): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

export function nightsBetween(start: ISODate, end: ISODate): number {
  const diff = parseISO(end).getTime() - parseISO(start).getTime();
  return Math.round(diff / DAY_MS);
}
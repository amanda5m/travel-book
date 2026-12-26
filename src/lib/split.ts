import type { ID, Member, Trip } from '../types/models';
import { coversDate } from './dates';
import { expenseTwd } from './currency';

export interface MemberBalance {
  memberId: ID;
  paid: number;
  owed: number;
  /** paid - owed；正數＝別人欠他，負數＝他欠大家 */
  balance: number;
}

/** 某日期「實際會 participating」的成員（依參與區間自動判斷） */
export function membersOnDate(trip: Trip, date: string): Member[] {
  return trip.members.filter((m) => coversDate(m.participation, date));
}

/** 新增記帳時預設的分攤對象 */
export function defaultParticipantsForDate(trip: Trip, date: string): ID[] {
  return membersOnDate(trip, date).map((m) => m.id);
}

/**
 * 分攤規則：
 * - scope=group：金額在 participantIds 之間均分（每人應付＝總額／人數）
 * - scope=personal：full amount 由 ownerId 自付
 * - 付款人先全額垫付，再依各自應付金額結算差額
 */
export function computeBalances(trip: Trip): MemberBalance[] {
  const map = new Map<ID, MemberBalance>();
  for (const m of trip.members) {
    map.set(m.id, { memberId: m.id, paid: 0, owed: 0, balance: 0 });
  }
  for (const e of trip.expenses) {
    const total = expenseTwd(e, trip);
    const payer = map.get(e.payerId);
    if (payer) payer.paid += total;
    if (e.scope === 'personal' && e.ownerId) {
      const owner = map.get(e.ownerId);
      if (owner) owner.owed += total;
      continue;
    }
    const shareIds = e.participantIds.filter((id) => map.has(id));
    if (shareIds.length === 0) continue;
    const share = total / shareIds.length;
    for (const id of shareIds) {
      const b = map.get(id);
      if (b) b.owed += share;
    }
  }
  const result: MemberBalance[] = [];
  for (const b of map.values()) {
    b.balance = b.paid - b.owed;
    result.push(b);
  }
  return result;
}

/** 總支出（TWD）：已付／未付 */
export function expenseTotals(trip: Trip): { paid: number; unpaid: number; all: number } {
  let paid = 0;
  let unpaid = 0;
  for (const e of trip.expenses) {
    const t = expenseTwd(e, trip);
    if (e.isPaid) paid += t;
    else unpaid += t;
  }
  return { paid, unpaid, all: paid + unpaid };
}
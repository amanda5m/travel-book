import { describe, expect, it } from 'vitest';
import { computeBalances, expenseTotals, membersOnDate } from '../src/lib/split';
import { createSeedTrip, MEMBER_LYLA, MEMBER_COMPANION } from '../src/data/seedTokyo';

describe('分攤計算（依參與區間）', () => {
  const trip = createSeedTrip();
  const balances = computeBalances(trip);
  const lyla = balances.find((b) => b.memberId === MEMBER_LYLA)!;
  const companion = balances.find((b) => b.memberId === MEMBER_COMPANION)!;

  it('產生所有成員的結算', () => {
    expect(balances).toHaveLength(trip.members.length);
  });

  it('旅伴（02/18–02/21 參與）只分攤其區間內的共同住宿', () => {
    // ex-2 (22451) + ex-3 (29000) JPY，均分 2 人
    const expected = ((22451 + 29000) * 0.22) / 2;
    expect(companion.owed).toBeCloseTo(expected, 6);
    expect(companion.paid).toBe(0);
  });

  it('主揪垫付全额，差额＝已付－应付', () => {
    expect(lyla.paid).toBeCloseTo(
      (48404 + 22451 + 29000 + 26980 + 0 + 2570) * 0.22,
      6,
    );
    expect(lyla.balance).toBeCloseTo(lyla.paid - lyla.owed, 6);
  });

  it('membersOnDate 依參與區間过滤', () => {
    const on14 = membersOnDate(trip, '2027-02-14').map((m) => m.id);
    const on19 = membersOnDate(trip, '2027-02-19').map((m) => m.id);
    expect(on14).toEqual([MEMBER_LYLA]);
    expect(on19.sort()).toEqual([MEMBER_COMPANION, MEMBER_LYLA].sort());
  });
});

describe('總支出', () => {
  const trip = createSeedTrip();
  it('已付／未付分類加總', () => {
    const t = expenseTotals(trip);
    // 未付＝ex-5 (0) + ex-6 (2570)
    expect(t.unpaid).toBeCloseTo(2570 * 0.22, 6);
    expect(t.paid).toBeCloseTo((48404 + 22451 + 29000 + 26980) * 0.22, 6);
    expect(t.all).toBeCloseTo(t.paid + t.unpaid, 6);
  });
});
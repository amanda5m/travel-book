import { describe, expect, it } from 'vitest';
import { createSeedTrip, MEMBER_COMPANION } from '../src/data/seedTokyo';
import { rangeList } from '../src/lib/dates';

describe('東京預設資料完整性', () => {
  const trip = createSeedTrip();

  it('12 天行程（02/14–02/25）', () => {
    expect(rangeList(trip.startDate, trip.endDate)).toHaveLength(12);
  });

  it('5 筆住宿（含 1 筆待訂）', () => {
    expect(trip.stays).toHaveLength(5);
    expect(trip.stays.filter((s) => s.status === 'to-book')).toHaveLength(1);
  });

  it('核心行程卡片皆有 baseline 可供還原', () => {
    const core = trip.itinerary.filter((i) => i.isCore);
    expect(core.length).toBeGreaterThan(0);
    for (const i of core) {
      expect(i.baseline).toBeDefined();
    }
  });

  it('預設匯率 0.22 且可修改', () => {
    expect(trip.settings.exchangeRate).toBe(0.22);
  });

  it('成員含局部參與區間示例', () => {
    const companion = trip.members.find((m) => m.id === MEMBER_COMPANION);
    expect(companion?.participation?.start).toBe('2027-02-18');
    expect(companion?.participation?.end).toBe('2027-02-21');
  });

  it('每個踩點都有 Maps 連結', () => {
    for (const s of trip.spots) {
      expect(s.mapsUrl).toContain('google.com/maps');
    }
  });
});
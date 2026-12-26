import { useEffect } from 'react';
import { useApp } from '../store/AppStore';
import { navigate } from '../store/useHashRoute';

export function JoinPage({ code }: { code: string }) {
  const { trips, setActiveTripId } = useApp();
  const trip = trips.find((t) => t.shareCode.toUpperCase() === code);

  useEffect(() => {
    if (trip) {
      setActiveTripId(trip.id);
      navigate(`t/${trip.id}/day`);
    }
  }, [trip, setActiveTripId]);

  if (!trip) {
    return (
      <div className="mx-auto max-w-md px-3 py-10 text-center">
        <div className="mb-2 text-3xl">🔍</div>
        <h1 className="text-lg font-black">找不到分享碼 {code} 的行程</h1>
        <p className="mt-2 text-sm text-tb-ink-soft">
          本地模式下，請先由旅長匯出 JSON 給你匯入；或確認你與旅長使用同一個 Supabase 雲端設定。
        </p>
        <button type="button" className="tb-btn-primary mt-4" onClick={() => navigate('trips')}>
          回行程總覽
        </button>
      </div>
    );
  }

  return null;
}
import { useState } from 'react';
import { useApp } from '../store/AppStore';
import { navigate } from '../store/useHashRoute';
import { THEME_PRESETS } from '../data/themes';
import { blankTrip } from '../lib/tripFactory';
import type { Trip } from '../types/models';
import { Chip } from '../components/ui';

const STATUS_LABEL: Record<Trip['status'], string> = {
  planning: '籌備中',
  active: '進行中',
  archived: '已封存',
};

export function TripsPage() {
  const { trips, setActiveTripId, createTrip } = useApp();
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [themeId, setThemeId] = useState(THEME_PRESETS[0].id);

  const open = (id: string) => {
    setActiveTripId(id);
    navigate(`t/${id}/day`);
  };

  const create = () => {
    if (!name.trim() || !start || !end) return;
    const theme = THEME_PRESETS.find((t) => t.id === themeId)?.theme ?? THEME_PRESETS[0].theme;
    const trip = blankTrip(name.trim(), theme, start, end);
    createTrip(trip);
    setShowNew(false);
    setName('');
    open(trip.id);
  };

  return (
    <div className="min-h-screen" style={{ ['--tb-paper' as string]: '#f2f7fa' }}>
      <div className="mx-auto max-w-3xl px-3 py-6">
        <div className="mb-1 text-center text-3xl">🗻</div>
        <h1 className="text-center text-2xl font-black">
          Travel <span className="tb-scribble">Book</span>
        </h1>
        <p className="mb-6 text-center text-sm text-tb-ink-soft">
          多人協作旅遊手冊・多行程・局部參與・封存回憶
        </p>

        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-black">我的行程</h2>
          <button type="button" className="tb-btn-accent" onClick={() => setShowNew((s) => !s)}>
            ＋ 新增行程
          </button>
        </div>

        {showNew ? (
          <div className="tb-card mb-4 space-y-2 p-3">
            <input className="tb-input" placeholder="行程名稱" value={name} onChange={(e) => setName(e.target.value)} />
            <div className="flex gap-2">
              <input className="tb-input" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
              <input className="tb-input" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
            <select className="tb-input" value={themeId} onChange={(e) => setThemeId(e.target.value)}>
              {THEME_PRESETS.map((t) => (
                <option key={t.id} value={t.id}>
                  主題：{t.label}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button type="button" className="tb-btn-primary flex-1" onClick={create}>
                建立
              </button>
              <button type="button" className="tb-btn-ghost" onClick={() => setShowNew(false)}>
                取消
              </button>
            </div>
          </div>
        ) : null}

        <div className="space-y-3">
          {trips.length === 0 ? (
            <div className="tb-card-dashed p-6 text-center text-sm text-tb-ink-soft">
              還沒有行程。按「＋ 新增行程」開始規劃，或至設定頁匯入 JSON。
            </div>
          ) : null}
          {trips.map((t) => (
            <button key={t.id} type="button" className="tb-card block w-full p-4 text-left" onClick={() => open(t.id)}>
              <div className="flex items-center gap-2">
                <span className="text-xl">{t.status === 'archived' ? '📦' : '🧭'}</span>
                <span className="flex-1 text-base font-black">{t.name}</span>
                <Chip>{STATUS_LABEL[t.status]}</Chip>
              </div>
              <div className="mt-1 text-xs text-tb-ink-soft">
                {t.startDate} ～ {t.endDate}・{t.members.length} 位成員・分享碼 {t.shareCode}
              </div>
            </button>
          ))}
        </div>

        <p className="mt-6 text-center text-[11px] text-tb-ink-soft">
          中途加入的旅伴：請使用「分享連結」（#／join／分享碼）進入
        </p>
      </div>
    </div>
  );
}
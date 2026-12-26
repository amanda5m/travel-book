import type { CSSProperties, ReactNode } from 'react';
import type { Trip } from '../types/models';
import { navigate } from '../store/useHashRoute';

export const PAGES = [
  { key: 'day', label: '每日行程', icon: '🗓️' },
  { key: 'stays', label: '航班住宿', icon: '✈️' },
  { key: 'transport', label: '交通總覽', icon: '🚄' },
  { key: 'spend', label: '支出', icon: '💰' },
  { key: 'ledger', label: '記帳', icon: '📒' },
  { key: 'packing', label: '行李', icon: '🧳' },
  { key: 'spots', label: '踩點攻略', icon: '📸' },
] as const;

export type PageKey = (typeof PAGES)[number]['key'];

export function themeStyle(trip: Trip | null): CSSProperties {
  const t = trip?.theme;
  const vars: Record<string, string> = {};
  if (t) {
    vars['--tb-primary'] = t.primary;
    vars['--tb-primary-deep'] = t.primaryDeep;
    vars['--tb-ice'] = t.ice;
    vars['--tb-snow'] = t.snow;
    vars['--tb-dusk'] = t.dusk;
    vars['--tb-dusk-deep'] = t.duskDeep;
    vars['--tb-accent'] = t.accent;
    vars['--tb-ink'] = t.ink;
    vars['--tb-ink-soft'] = t.inkSoft;
    vars['--tb-paper'] = t.paper;
  }
  return vars as CSSProperties;
}

export function AppShell({
  trip,
  page,
  memberNickname,
  onSwitchTrip,
  onSettings,
  children,
}: {
  trip: Trip;
  page: string;
  memberNickname: string;
  onSwitchTrip: () => void;
  onSettings: () => void;
  children: ReactNode;
}) {
  const go = (key: string) => navigate(`t/${trip.id}/${key}`);
  return (
    <div className="min-h-screen pb-24 md:pb-8" style={themeStyle(trip)}>
      <header className="sticky top-0 z-30 border-b-2 bg-white/90 backdrop-blur" style={{ borderColor: 'var(--tb-ice)' }}>
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2">
          <button type="button" className="tb-btn-ghost px-2 py-1 text-xs" onClick={onSwitchTrip}>
            ⬅ 行程
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-black">{trip.name}</div>
            <div className="text-[11px] text-tb-ink-soft">
              {trip.startDate} ～ {trip.endDate}・{memberNickname}
              {trip.status === 'archived' ? '・🔒 已封存' : ''}
            </div>
          </div>
          <button type="button" className="tb-btn-ghost px-2 py-1 text-sm" onClick={onSettings} title="設定">
            ⚙️
          </button>
        </div>
        {/* 桌機頂部頁籤 */}
        <nav className="mx-auto hidden max-w-3xl gap-1 px-3 pb-2 md:flex">
          {PAGES.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => go(p.key)}
              className="rounded-tb px-3 py-1.5 text-sm font-bold"
              style={
                page === p.key
                  ? { background: 'var(--tb-primary-deep)', color: 'white' }
                  : { color: 'var(--tb-ink-soft)' }
              }
            >
              {p.icon} {p.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-3 py-4">{children}</main>

      {/* 手機底部頁籤 */}
      <nav
        className="tb-safe-bottom fixed inset-x-0 bottom-0 z-30 border-t-2 bg-white/95 backdrop-blur md:hidden"
        style={{ borderColor: 'var(--tb-ice)' }}
      >
        <div className="flex overflow-x-auto">
          {PAGES.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => go(p.key)}
              className="flex min-w-[64px] flex-1 flex-col items-center gap-0.5 py-1.5 text-[10px] font-bold"
              style={page === p.key ? { color: 'var(--tb-primary-deep)' } : { color: 'var(--tb-ink-soft)' }}
            >
              <span className="text-lg">{p.icon}</span>
              {p.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
import { useMemo, useRef, useState } from 'react';
import { useApp } from '../store/AppStore';
import type { Spot, SpotCategory, Trip } from '../types/models';
import { compressImage } from '../lib/image';
import { fmtShort } from '../lib/dates';
import { SPOT_CATEGORY_LABEL } from '../lib/labels';
import { uid } from '../lib/id';
import { Chip, ConfirmButton, Field, Modal, ReadOnlyBanner, SectionTitle } from '../components/ui';

const CATEGORIES: (SpotCategory | 'all')[] = ['all', 'sight', 'food', 'shopping', 'backup'];

function NewSpotModal({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const { patchTrip } = useApp();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SpotCategory>('sight');
  const [area, setArea] = useState('');
  const [date, setDate] = useState('');

  const save = () => {
    if (!name.trim()) return;
    const spot: Spot = {
      id: uid('sp'),
      name: name.trim(),
      category,
      area,
      date: date || null,
      visited: false,
      note: '',
      mustSee: '',
      bestTime: '',
      closedAndQueue: '',
      bookingStatus: 'none',
      bookingNote: '',
      rainPlan: '',
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name.trim())}`,
      albumUrl: '',
      photoData: '',
    };
    patchTrip(trip.id, (t) => ({ ...t, spots: [...t.spots, spot] }), `新增踩點「${spot.name}」`);
    onClose();
  };

  return (
    <Modal title="新增踩點" onClose={onClose}>
      <div className="space-y-2">
        <Field label="名稱">
          <input className="tb-input" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="類別">
            <select className="tb-input" value={category} onChange={(e) => setCategory(e.target.value as SpotCategory)}>
              {(['sight', 'food', 'shopping', 'backup'] as SpotCategory[]).map((c) => (
                <option key={c} value={c}>
                  {SPOT_CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="區域">
            <input className="tb-input" value={area} onChange={(e) => setArea(e.target.value)} />
          </Field>
        </div>
        <Field label="建議日期（可留空）">
          <input className="tb-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <div className="flex gap-2">
          <button type="button" className="tb-btn-primary flex-1" onClick={save}>
            建立
          </button>
          <button type="button" className="tb-btn-ghost" onClick={onClose}>
            取消
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function SpotsPage({ trip }: { trip: Trip }) {
  const { patchTrip } = useApp();
  const [cat, setCat] = useState<SpotCategory | 'all'>('all');
  const [visitedFilter, setVisitedFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [areaQuery, setAreaQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadTarget = useRef<string | null>(null);
  const readOnly = trip.status === 'archived';

  const dates = useMemo(() => Array.from(new Set(trip.spots.map((s) => s.date).filter(Boolean))) as string[], [trip.spots]);

  const spots = useMemo(
    () =>
      trip.spots.filter((s) => {
        if (cat !== 'all' && s.category !== cat) return false;
        if (visitedFilter === 'yes' && !s.visited) return false;
        if (visitedFilter === 'no' && s.visited) return false;
        if (areaQuery && !s.area.includes(areaQuery)) return false;
        if (dateFilter !== 'all' && s.date !== dateFilter) return false;
        return true;
      }),
    [trip.spots, cat, visitedFilter, areaQuery, dateFilter],
  );

  const patchSpot = (id: string, updater: (s: Spot) => Spot, message?: string) => {
    patchTrip(
      trip.id,
      (t) => ({ ...t, spots: t.spots.map((s) => (s.id === id ? updater(s) : s)) }),
      message,
    );
  };

  const onUpload = async (file: File) => {
    const id = uploadTarget.current;
    if (!id) return;
    try {
      const data = await compressImage(file, 800, 0.8);
      patchSpot(id, (s) => ({ ...s, photoData: data }), `上傳代表圖`);
    } catch {
      alert('圖片處理失敗');
    }
  };

  return (
    <div>
      {readOnly ? <ReadOnlyBanner /> : null}
      <SectionTitle hint="攻略＋輕量踩點">必拍景點＆美食</SectionTitle>

      <div className="tb-card mb-3 space-y-2 p-3">
        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className="tb-chip border-2"
              style={
                cat === c
                  ? { background: 'var(--tb-primary-deep)', color: 'white', borderColor: 'var(--tb-primary-deep)' }
                  : { background: 'white', color: 'var(--tb-ink-soft)', borderColor: 'var(--tb-ice)' }
              }
              onClick={() => setCat(c)}
            >
              {c === 'all' ? '全部' : SPOT_CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <select className="tb-input flex-1" value={visitedFilter} onChange={(e) => setVisitedFilter(e.target.value as typeof visitedFilter)}>
            <option value="all">踩點：全部</option>
            <option value="yes">已踩點</option>
            <option value="no">未踩點</option>
          </select>
          <select className="tb-input flex-1" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
            <option value="all">日期：全部</option>
            {dates.map((d) => (
              <option key={d} value={d}>
                {fmtShort(d)}
              </option>
            ))}
          </select>
          <input className="tb-input flex-1" placeholder="區域篩選" value={areaQuery} onChange={(e) => setAreaQuery(e.target.value)} />
        </div>
      </div>

      <div className="space-y-2">
        {spots.map((s) => {
          const expanded = expandedId === s.id;
          return (
            <div key={s.id} className="tb-card overflow-hidden">
              <div className="flex items-center gap-2 p-3">
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => setExpandedId(expanded ? null : s.id)}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-black">{s.name}</span>
                    <Chip>{SPOT_CATEGORY_LABEL[s.category]}</Chip>
                    {s.area ? <span className="text-xs text-tb-ink-soft">📍{s.area}</span> : null}
                    {s.date ? <span className="text-xs text-tb-ink-soft">{fmtShort(s.date)}</span> : null}
                  </div>
                  <div className="mt-0.5 text-[11px] text-tb-ink-soft">
                    {expanded ? '收合 ▲' : '點開攻略 ▼'}
                    {s.note ? `・心得：${s.note.slice(0, 20)}${s.note.length > 20 ? '…' : ''}` : ''}
                  </div>
                </button>
                {/* 手繪風格踩點印章 */}
                <button
                  type="button"
                  disabled={readOnly}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-black"
                  style={{
                    borderColor: s.visited ? 'var(--tb-accent)' : 'var(--tb-ice)',
                    color: s.visited ? 'var(--tb-accent)' : 'var(--tb-ink-soft)',
                    transform: 'rotate(-12deg)',
                    borderStyle: 'dashed',
                  }}
                  onClick={() =>
                    patchSpot(
                      s.id,
                      (x) => ({ ...x, visited: !x.visited }),
                      `${s.visited ? '取消' : ''}踩點「${s.name}」`,
                    )
                  }
                  title={s.visited ? '已踩點（點擊取消）' : '標記已踩點'}
                >
                  {s.visited ? '已踩點' : '未踩'}
                </button>
              </div>

              {expanded ? (
                <div className="space-y-2 border-t-2 border-dashed p-3" style={{ borderColor: 'var(--tb-ice)' }}>
                  <Field label="必點／必拍重點">
                    <input className="tb-input" disabled={readOnly} value={s.mustSee} onChange={(e) => patchSpot(s.id, (x) => ({ ...x, mustSee: e.target.value }))} />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="建議時段">
                      <input className="tb-input" disabled={readOnly} value={s.bestTime} onChange={(e) => patchSpot(s.id, (x) => ({ ...x, bestTime: e.target.value }))} />
                    </Field>
                    <Field label="公休／排隊提醒">
                      <input className="tb-input" disabled={readOnly} value={s.closedAndQueue} onChange={(e) => patchSpot(s.id, (x) => ({ ...x, closedAndQueue: e.target.value }))} />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="預約狀態">
                      <select
                        className="tb-input"
                        disabled={readOnly}
                        value={s.bookingStatus}
                        onChange={(e) => patchSpot(s.id, (x) => ({ ...x, bookingStatus: e.target.value as Spot['bookingStatus'] }))}
                      >
                        <option value="none">不需要</option>
                        <option value="needed">需預約</option>
                        <option value="booked">已預約</option>
                      </select>
                    </Field>
                    <Field label="預約備註">
                      <input className="tb-input" disabled={readOnly} value={s.bookingNote} onChange={(e) => patchSpot(s.id, (x) => ({ ...x, bookingNote: e.target.value }))} />
                    </Field>
                  </div>
                  <Field label="雨備方案">
                    <input className="tb-input" disabled={readOnly} value={s.rainPlan} onChange={(e) => patchSpot(s.id, (x) => ({ ...x, rainPlan: e.target.value }))} />
                  </Field>
                  <Field label="簡短心得">
                    <textarea className="tb-input" rows={2} disabled={readOnly} value={s.note} onChange={(e) => patchSpot(s.id, (x) => ({ ...x, note: e.target.value }))} />
                  </Field>
                  <div className="flex flex-wrap gap-2">
                    <a className="tb-btn-primary px-3 py-1.5 text-xs" href={s.mapsUrl} target="_blank" rel="noreferrer">
                      🗺 Google Maps 導航
                    </a>
                    {s.albumUrl ? (
                      <a className="tb-btn-ghost px-3 py-1.5 text-xs" href={s.albumUrl} target="_blank" rel="noreferrer">
                        📔 共享相簿
                      </a>
                    ) : null}
                  </div>
                  {!readOnly ? (
                    <>
                      <Field label="外部共享相簿連結（Google 相簿等）">
                        <input className="tb-input" value={s.albumUrl} onChange={(e) => patchSpot(s.id, (x) => ({ ...x, albumUrl: e.target.value }))} placeholder="https://photos.app.goo.gl/..." />
                      </Field>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="tb-btn-ghost px-2 py-1 text-xs"
                          onClick={() => {
                            uploadTarget.current = s.id;
                            fileRef.current?.click();
                          }}
                        >
                          📷 上傳代表圖（限 1 張，自動壓縮 WebP ≤800px）
                        </button>
                        {s.photoData ? (
                          <button
                            type="button"
                            className="tb-btn-ghost px-2 py-1 text-xs"
                            onClick={() => patchSpot(s.id, (x) => ({ ...x, photoData: '' }))}
                          >
                            移除圖片
                          </button>
                        ) : null}
                      </div>
                      {s.photoData ? (
                        <img src={s.photoData} alt={s.name} className="rounded-tb border-2" style={{ borderColor: 'var(--tb-ice)', maxWidth: 240 }} />
                      ) : (
                        <p className="text-[11px] text-tb-ink-soft">不強制上傳原圖：以「已踩點印章」＋共享相簿連結即可</p>
                      )}
                      <div className="flex justify-end">
                        <ConfirmButton
                          onConfirm={() =>
                            patchTrip(
                              trip.id,
                              (t) => ({ ...t, spots: t.spots.filter((x) => x.id !== s.id) }),
                              `刪除踩點「${s.name}」`,
                            )
                          }
                        >
                          🗑 刪除此踩點
                        </ConfirmButton>
                      </div>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
        {spots.length === 0 ? (
          <div className="tb-card-dashed p-6 text-center text-sm text-tb-ink-soft">沒有符合條件的踩點</div>
        ) : null}
      </div>

      {!readOnly ? (
        <button type="button" className="tb-btn-accent mt-3 w-full" onClick={() => setShowNew(true)}>
          ＋ 新增踩點
        </button>
      ) : null}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void onUpload(f);
          e.target.value = '';
        }}
      />
      {showNew ? <NewSpotModal trip={trip} onClose={() => setShowNew(false)} /> : null}
    </div>
  );
}
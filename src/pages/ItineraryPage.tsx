import { useMemo, useState } from 'react';
import { useApp } from '../store/AppStore';
import type { ItineraryItem, TransportMode, Trip } from '../types/models';
import { coversDate, fmtLong, fmtShort, rangeList, weekdayZh } from '../lib/dates';
import { ITEM_CATEGORY_LABEL, MODE_ICON, MODE_LABEL } from '../lib/labels';
import { uid } from '../lib/id';
import { Chip, ConfirmButton, Field, MemberTag, Modal, ReadOnlyBanner } from '../components/ui';

type Category = ItineraryItem['category'];
const CATEGORIES: Category[] = ['sight', 'food', 'shopping', 'transfer', 'rain', 'other'];
const MODES: (TransportMode | null)[] = [null, 'train', 'metro', 'bus', 'taxi', 'walk', 'car', 'plane', 'bike', 'other'];

function ItemEditor({ trip, item, date, onClose }: { trip: Trip; item: ItineraryItem | null; date: string; onClose: () => void }) {
  const { patchTrip, currentMemberId } = useApp();
  const [draft, setDraft] = useState<ItineraryItem>(
    item ?? {
      id: uid('it'),
      date,
      time: '',
      title: '',
      area: '',
      transport: null,
      transportNote: '',
      stayMinutes: null,
      lodging: '',
      participantIds: [],
      category: 'sight',
      note: '',
      rainPlan: '',
      isCore: false,
      order: 0,
    },
  );

  const toggleParticipant = (id: string) => {
    setDraft((d) => ({
      ...d,
      participantIds: d.participantIds.includes(id)
        ? d.participantIds.filter((x) => x !== id)
        : [...d.participantIds, id],
    }));
  };

  const save = () => {
    if (!draft.title.trim()) return;
    patchTrip(
      trip.id,
      (t) => ({
        ...t,
        itinerary: item
          ? t.itinerary.map((x) => (x.id === draft.id ? { ...draft, updatedBy: currentMemberId ?? undefined, updatedAt: new Date().toISOString() } : x))
          : [...t.itinerary, { ...draft, isCore: false }],
      }),
      item ? `調整行程「${draft.title}」` : `新增行程「${draft.title}」`,
    );
    onClose();
  };

  return (
    <Modal title={item ? '編輯行程卡片' : '新增行程卡片'} onClose={onClose}>
      <div className="space-y-2">
        <Field label="標題">
          <input className="tb-input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="時間">
            <input className="tb-input" type="time" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
          </Field>
          <Field label="類別">
            <select className="tb-input" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {ITEM_CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="區域">
            <input className="tb-input" value={draft.area} onChange={(e) => setDraft({ ...draft, area: e.target.value })} />
          </Field>
          <Field label="住宿">
            <input className="tb-input" value={draft.lodging} onChange={(e) => setDraft({ ...draft, lodging: e.target.value })} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="交通方式">
            <select
              className="tb-input"
              value={draft.transport ?? ''}
              onChange={(e) => setDraft({ ...draft, transport: (e.target.value || null) as TransportMode | null })}
            >
              <option value="">待確認</option>
              {MODES.filter((m): m is TransportMode => m !== null).map((m) => (
                <option key={m} value={m}>
                  {MODE_ICON[m]} {MODE_LABEL[m]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="預計停留（分鐘）">
            <input
              className="tb-input"
              type="number"
              value={draft.stayMinutes ?? ''}
              onChange={(e) => setDraft({ ...draft, stayMinutes: e.target.value === '' ? null : Number(e.target.value) })}
            />
          </Field>
        </div>
        <Field label="交通備註">
          <input className="tb-input" value={draft.transportNote} onChange={(e) => setDraft({ ...draft, transportNote: e.target.value })} />
        </Field>
        <Field label="個人備註">
          <textarea className="tb-input" rows={2} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
        </Field>
        <Field label="雨備／替代方案">
          <input className="tb-input" value={draft.rainPlan} onChange={(e) => setDraft({ ...draft, rainPlan: e.target.value })} />
        </Field>
        <Field label="排序（數字越小越前面）">
          <input
            className="tb-input"
            type="number"
            value={draft.order}
            onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) || 0 })}
          />
        </Field>
        <div>
          <span className="tb-label">參與人員（不勾＝全員）</span>
          <div className="flex flex-wrap gap-2">
            {trip.members.map((m) => (
              <button
                key={m.id}
                type="button"
                className="tb-chip border-2"
                style={
                  draft.participantIds.includes(m.id)
                    ? { background: m.color, color: 'white', borderColor: m.color }
                    : { background: 'white', color: m.color, borderColor: 'var(--tb-ice)' }
                }
                onClick={() => toggleParticipant(m.id)}
              >
                {m.nickname}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" className="tb-btn-primary flex-1" onClick={save}>
            儲存
          </button>
          <button type="button" className="tb-btn-ghost" onClick={onClose}>
            取消
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function ItineraryPage({ trip }: { trip: Trip }) {
  const { patchTrip, currentMemberId } = useApp();
  const dates = useMemo(() => rangeList(trip.startDate, trip.endDate), [trip.startDate, trip.endDate]);
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date().toISOString().slice(0, 10);
    return dates.includes(today) ? today : dates[0];
  });
  const [onlyMine, setOnlyMine] = useState(false);
  const [editing, setEditing] = useState<ItineraryItem | null | 'new'>(null);
  const readOnly = trip.status === 'archived';
  const me = trip.members.find((m) => m.id === currentMemberId);
  const myRange = me?.participation ?? null;

  const dayIndex = dates.indexOf(selectedDate) + 1;

  const items = useMemo(() => {
    const list = trip.itinerary.filter((i) => i.date === selectedDate);
    const filtered = onlyMine
      ? list.filter(
          (i) =>
            coversDate(myRange, i.date) &&
            (i.participantIds.length === 0 || (me ? i.participantIds.includes(me.id) : true)),
        )
      : list;
    return [...filtered].sort((a, b) => {
      const ta = a.time || '99:99';
      const tb = b.time || '99:99';
      if (ta !== tb) return ta.localeCompare(tb);
      return a.order - b.order || a.id.localeCompare(b.id);
    });
  }, [trip.itinerary, selectedDate, onlyMine, myRange, me]);

  const canAddHere =
    !readOnly && (myRange ? coversDate(myRange, selectedDate) : true);

  return (
    <div>
      {readOnly ? <ReadOnlyBanner /> : null}

      {/* 日期時間軸 */}
      <div className="mb-2 flex gap-1 overflow-x-auto pb-1">
        {dates.map((d, i) => (
          <button
            key={d}
            type="button"
            className="flex min-w-[52px] flex-col items-center rounded-tb border-2 px-2 py-1 text-xs font-bold"
            style={
              selectedDate === d
                ? { background: 'var(--tb-primary-deep)', color: 'white', borderColor: 'var(--tb-primary-deep)' }
                : { background: 'white', color: 'var(--tb-ink-soft)', borderColor: 'var(--tb-ice)' }
            }
            onClick={() => setSelectedDate(d)}
          >
            <span>D{i + 1}</span>
            <span>{fmtShort(d)}</span>
            <span className="text-[10px]">{weekdayZh(d)}</span>
          </button>
        ))}
      </div>

      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm font-black">
          D{dayIndex}・{fmtLong(selectedDate)}
        </div>
        <button
          type="button"
          className="tb-chip border-2"
          style={
            onlyMine
              ? { background: 'var(--tb-accent)', color: 'white', borderColor: 'var(--tb-accent)' }
              : { background: 'white', color: 'var(--tb-ink-soft)', borderColor: 'var(--tb-ice)' }
          }
          onClick={() => setOnlyMine((s) => !s)}
        >
          {onlyMine ? '🙋 只看我參與的' : '👥 看完整行程'}
        </button>
      </div>

      <div className="space-y-2">
        {items.map((i) => (
          <div key={i.id} className="tb-card p-3">
            <div className="flex flex-wrap items-center gap-2">
              {i.time ? <span className="tb-chip bg-tb-ice font-mono text-tb-primary-deep">{i.time}</span> : null}
              <span className="font-black">{i.title}</span>
              <Chip>{ITEM_CATEGORY_LABEL[i.category]}</Chip>
              {i.isCore && i.updatedBy ? <Chip color="#8d8198">已由旅伴調整</Chip> : null}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1 text-xs text-tb-ink-soft">
              {i.area ? <span>📍{i.area}</span> : null}
              {i.transport ? (
                <span>
                  {MODE_ICON[i.transport]} {MODE_LABEL[i.transport]}
                  {i.transportNote ? `・${i.transportNote}` : ''}
                </span>
              ) : (
                <span className="tb-chip" style={{ background: 'var(--tb-ice)', color: 'var(--tb-dusk-deep)' }}>
                  交通待確認
                </span>
              )}
              {i.stayMinutes ? <span>⏳{i.stayMinutes} 分鐘</span> : null}
              {i.lodging ? <span>🏨{i.lodging}</span> : null}
            </div>
            {i.participantIds.length > 0 ? (
              <div className="mt-1 flex flex-wrap gap-1">
                {i.participantIds.map((id) => (
                  <MemberTag key={id} member={trip.members.find((m) => m.id === id)} />
                ))}
              </div>
            ) : null}
            {i.note ? <p className="mt-1 rounded-tb bg-tb-snow p-2 text-xs">📝 {i.note}</p> : null}
            {i.rainPlan ? <p className="mt-1 rounded-tb bg-tb-snow p-2 text-xs">🌧 {i.rainPlan}</p> : null}
            {!readOnly && (
              <div className="mt-2 flex gap-2">
                <button type="button" className="tb-btn-ghost px-2 py-1 text-xs" onClick={() => setEditing(i)}>
                  編輯
                </button>
                {i.isCore && i.updatedBy && i.baseline ? (
                  <ConfirmButton
                    onConfirm={() =>
                      patchTrip(
                        trip.id,
                        (t) => ({
                          ...t,
                          itinerary: t.itinerary.map((x) =>
                            x.id === i.id
                              ? { ...x, ...i.baseline, updatedBy: undefined, updatedAt: new Date().toISOString() }
                              : x,
                          ),
                        }),
                        `還原預設「${i.title}」`,
                      )
                    }
                  >
                    還原預設
                  </ConfirmButton>
                ) : null}
                <ConfirmButton
                  onConfirm={() =>
                    patchTrip(
                      trip.id,
                      (t) => ({ ...t, itinerary: t.itinerary.filter((x) => x.id !== i.id) }),
                      `刪除「${i.title}」`,
                    )
                  }
                >
                  🗑
                </ConfirmButton>
              </div>
            )}
          </div>
        ))}
        {items.length === 0 ? (
          <div className="tb-card-dashed p-6 text-center text-sm text-tb-ink-soft">
            {onlyMine ? '你這段沒有被標記的行程卡片' : '這天還沒有行程卡片'}
          </div>
        ) : null}
        {canAddHere ? (
          <button type="button" className="tb-btn-accent w-full" onClick={() => setEditing('new')}>
            ＋ 在這天新增卡片
          </button>
        ) : null}
      </div>

      {editing ? (
        <ItemEditor
          trip={trip}
          item={editing === 'new' ? null : editing}
          date={selectedDate}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </div>
  );
}
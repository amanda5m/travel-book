import { useState } from 'react';
import { useApp } from '../store/AppStore';
import type { TransportLeg, TransportMode, Trip } from '../types/models';
import { fmtShort } from '../lib/dates';
import { BOOKING_COLOR, BOOKING_LABEL, MODE_ICON, MODE_LABEL } from '../lib/labels';
import { uid } from '../lib/id';
import { Chip, ConfirmButton, Field, MemberTag, Modal, ReadOnlyBanner, SectionTitle } from '../components/ui';

const MODES: TransportMode[] = ['plane', 'train', 'metro', 'bus', 'taxi', 'walk', 'car', 'bike', 'ferry', 'other'];

function LegEditor({ trip, leg, onClose }: { trip: Trip; leg: TransportLeg | null; onClose: () => void }) {
  const { patchTrip, currentMemberId } = useApp();
  const [draft, setDraft] = useState<TransportLeg>(
    leg ?? {
      id: uid('tl'),
      date: trip.startDate,
      from: '',
      to: '',
      mode: 'train',
      detail: '',
      bookingStatus: 'unknown',
      personalOwner: null,
      participantIds: [],
      note: '',
      isCore: false,
    },
  );
  const [personal, setPersonal] = useState(leg?.personalOwner != null);

  const save = () => {
    patchTrip(
      trip.id,
      (t) => ({
        ...t,
        transport: leg
          ? t.transport.map((l) => (l.id === draft.id ? { ...draft, personalOwner: personal ? currentMemberId : null } : l))
          : [...t.transport, { ...draft, isCore: false, personalOwner: personal ? currentMemberId : null }],
      }),
      leg ? `修改交通段落` : '新增交通段落',
    );
    onClose();
  };

  return (
    <Modal title={leg ? '編輯交通' : '新增交通'} onClose={onClose}>
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Field label="日期">
            <input className="tb-input" type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
          </Field>
          <Field label="方式">
            <select
              className="tb-input"
              value={draft.mode}
              onChange={(e) => setDraft({ ...draft, mode: e.target.value as TransportMode })}
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {MODE_LABEL[m]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="從">
            <input className="tb-input" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
          </Field>
          <Field label="到">
            <input className="tb-input" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
          </Field>
        </div>
        <Field label="班次／票價／細節">
          <input className="tb-input" value={draft.detail} onChange={(e) => setDraft({ ...draft, detail: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="訂票狀態">
            <select
              className="tb-input"
              value={draft.bookingStatus}
              onChange={(e) => setDraft({ ...draft, bookingStatus: e.target.value as TransportLeg['bookingStatus'] })}
            >
              <option value="booked">已訂</option>
              <option value="to-book">待訂</option>
              <option value="unknown">待確認</option>
            </select>
          </Field>
          <Field label="備註">
            <input className="tb-input" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={personal}
            onChange={(e) => setPersonal(e.target.checked)}
          />
          個人段落（我自己的進出機場／新幹線班次）
        </label>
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

export function TransportPage({ trip }: { trip: Trip }) {
  const { patchTrip } = useApp();
  const [editing, setEditing] = useState<TransportLeg | null | 'new'>(null);
  const readOnly = trip.status === 'archived';
  const legs = [...trip.transport].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div>
      {readOnly ? <ReadOnlyBanner /> : null}
      <SectionTitle hint="跨區移動彙整">交通段落</SectionTitle>
      <div className="tb-card-dashed mb-3 p-3 text-sm">
        <div className="mb-1 text-xs font-black text-tb-ink-soft">💳 IC 卡／票券提醒</div>
        {trip.travelNotes || '尚未填寫（至設定頁補充）'}
      </div>
      <div className="space-y-2">
        {legs.map((l) => (
          <div key={l.id} className="tb-card p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg">{MODE_ICON[l.mode]}</span>
              <span className="font-black">
                {l.from} → {l.to}
              </span>
              <Chip>{MODE_LABEL[l.mode]}</Chip>
              <span className="flex-1" />
              <Chip color={BOOKING_COLOR[l.bookingStatus]}>{BOOKING_LABEL[l.bookingStatus]}</Chip>
            </div>
            <div className="mt-1 text-sm">
              {fmtShort(l.date)}・{l.detail || '待確認'}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {l.personalOwner ? (
                <Chip color="#8d8198">個人段落</Chip>
              ) : l.isCore ? (
                <Chip color="#2e7ea6">核心</Chip>
              ) : null}
              {l.participantIds.map((id) => (
                <MemberTag key={id} member={trip.members.find((m) => m.id === id)} />
              ))}
              {l.note ? <span className="text-xs text-tb-ink-soft">・{l.note}</span> : null}
            </div>
            {!readOnly && (
              <div className="mt-2 flex gap-2">
                <button type="button" className="tb-btn-ghost px-2 py-1 text-xs" onClick={() => setEditing(l)}>
                  編輯
                </button>
                <ConfirmButton
                  onConfirm={() =>
                    patchTrip(
                      trip.id,
                      (t) => ({ ...t, transport: t.transport.filter((x) => x.id !== l.id) }),
                      '刪除交通段落',
                    )
                  }
                >
                  🗑
                </ConfirmButton>
              </div>
            )}
          </div>
        ))}
        {legs.length === 0 ? <p className="text-sm text-tb-ink-soft">尚無交通資料</p> : null}
        {!readOnly ? (
          <button type="button" className="tb-btn-accent w-full" onClick={() => setEditing('new')}>
            ＋ 新增交通段落（可填自己的班次）
          </button>
        ) : null}
      </div>
      {editing ? <LegEditor trip={trip} leg={editing === 'new' ? null : editing} onClose={() => setEditing(null)} /> : null}
    </div>
  );
}
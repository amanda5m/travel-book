import { useState } from 'react';
import { useApp } from '../store/AppStore';
import type { Stay, Trip } from '../types/models';
import { coversDate, fmtShort } from '../lib/dates';
import { fmtDual } from '../lib/currency';
import { BOOKING_COLOR, BOOKING_LABEL, MODE_ICON } from '../lib/labels';
import { uid } from '../lib/id';
import { Chip, ConfirmButton, Field, MaskedSecret, Modal, ReadOnlyBanner, SectionTitle } from '../components/ui';

function StayEditor({
  trip,
  stay,
  onClose,
}: {
  trip: Trip;
  stay: Stay | null;
  onClose: () => void;
}) {
  const { patchTrip } = useApp();
  const [draft, setDraft] = useState<Stay>(
    stay ?? {
      id: uid('stay'),
      startDate: trip.startDate,
      endDate: trip.startDate,
      hotel: '',
      area: '',
      nights: 1,
      status: 'to-book',
      priceJpy: null,
      priceTwd: null,
      confirmationCode: '',
      pin: '',
      checkIn: '',
      checkOut: '',
      notes: '',
      isCore: false,
    },
  );
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');

  const set = <K extends keyof Stay>(key: K, value: Stay[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const save = () => {
    patchTrip(
      trip.id,
      (t) => ({
        ...t,
        stays: stay
          ? t.stays.map((s) => (s.id === draft.id ? { ...draft, updatedBy: t.meta.lastEditedBy ?? undefined, updatedAt: new Date().toISOString() } : s))
          : [...t.stays, { ...draft, isCore: false }],
      }),
      stay ? `修改住宿 ${draft.hotel}` : `新增住宿 ${draft.hotel}`,
    );
    onClose();
  };

  return (
    <Modal title={stay ? '編輯住宿' : '新增住宿'} onClose={onClose}>
      <div className="space-y-2">
        <Field label="飯店">
          <input className="tb-input" value={draft.hotel} onChange={(e) => set('hotel', e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="區域">
            <input className="tb-input" value={draft.area} onChange={(e) => set('area', e.target.value)} />
          </Field>
          <Field label="夜數">
            <input
              className="tb-input"
              type="number"
              value={draft.nights}
              onChange={(e) => set('nights', Number(e.target.value) || 0)}
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="入住日期">
            <input className="tb-input" type="date" value={draft.startDate} onChange={(e) => set('startDate', e.target.value)} />
          </Field>
          <Field label="退房日期">
            <input className="tb-input" type="date" value={draft.endDate} onChange={(e) => set('endDate', e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="狀態">
            <select className="tb-input" value={draft.status} onChange={(e) => set('status', e.target.value as Stay['status'])}>
              <option value="booked">已訂</option>
              <option value="to-book">待訂</option>
              <option value="cancelled">取消</option>
            </select>
          </Field>
          <Field label="日幣價格">
            <input
              className="tb-input"
              type="number"
              value={draft.priceJpy ?? ''}
              onChange={(e) => set('priceJpy', e.target.value === '' ? null : Number(e.target.value))}
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="入住時間">
            <input className="tb-input" value={draft.checkIn} onChange={(e) => set('checkIn', e.target.value)} placeholder="15:00" />
          </Field>
          <Field label="退房時間">
            <input className="tb-input" value={draft.checkOut} onChange={(e) => set('checkOut', e.target.value)} placeholder="10:00" />
          </Field>
        </div>

        <div className="tb-card-dashed space-y-2 p-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-tb-ink-soft">確認碼／PIN（預設唯讀，解鎖才可改）</span>
            {!unlocked ? (
              <span className="flex items-center gap-1">
                <input
                  className="tb-input w-20 py-1"
                  type="password"
                  placeholder="編輯 PIN"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                />
                <button
                  type="button"
                  className="tb-btn-ghost px-2 py-1 text-xs"
                  onClick={() => {
                    if (pinInput === trip.editPin) setUnlocked(true);
                  }}
                >
                  解鎖
                </button>
              </span>
            ) : (
              <Chip color="#379680">已解鎖</Chip>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="確認碼">
              <input
                className="tb-input"
                disabled={!unlocked}
                value={draft.confirmationCode}
                onChange={(e) => set('confirmationCode', e.target.value)}
              />
            </Field>
            <Field label="PIN">
              <input
                className="tb-input"
                disabled={!unlocked}
                value={draft.pin}
                onChange={(e) => set('pin', e.target.value)}
              />
            </Field>
          </div>
        </div>

        <Field label="備註">
          <textarea className="tb-input" rows={2} value={draft.notes} onChange={(e) => set('notes', e.target.value)} />
        </Field>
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

export function StaysFlightsPage({ trip }: { trip: Trip }) {
  const { patchTrip, currentMemberId } = useApp();
  const [editing, setEditing] = useState<Stay | null | 'new'>(null);
  const readOnly = trip.status === 'archived';
  const me = trip.members.find((m) => m.id === currentMemberId);
  const flights = trip.transport.filter((l) => l.mode === 'plane');

  const myStayRange = me?.participation ?? null;

  return (
    <div>
      {readOnly ? <ReadOnlyBanner /> : null}
      <SectionTitle hint="去回程">航班</SectionTitle>
      <div className="space-y-2">
        {flights.map((f) => (
          <div key={f.id} className="tb-card p-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">{MODE_ICON.plane}</span>
              <span className="font-black">
                {f.from} → {f.to}
              </span>
              <span className="flex-1" />
              <Chip color={BOOKING_COLOR[f.bookingStatus]}>{BOOKING_LABEL[f.bookingStatus]}</Chip>
            </div>
            <div className="mt-1 text-sm text-tb-ink-soft">
              {f.date}・{f.detail}
            </div>
          </div>
        ))}
        {flights.length === 0 ? <p className="text-sm text-tb-ink-soft">無航班資料（至交通總覽新增）</p> : null}
      </div>

      <SectionTitle hint={`${trip.stays.length} 筆・含待訂`}>住宿</SectionTitle>
      <div className="space-y-2">
        {trip.stays.map((s) => {
          const mine = myStayRange ? coversDate(myStayRange, s.startDate) : false;
          return (
            <div
              key={s.id}
              className="tb-card p-3"
              style={mine ? { borderColor: 'var(--tb-accent)' } : undefined}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-black">{s.hotel}</span>
                <Chip color={s.status === 'booked' ? '#379680' : '#f0956b'}>
                  {s.status === 'booked' ? '已訂' : s.status === 'to-book' ? '待訂' : '取消'}
                </Chip>
                {mine ? <Chip color="#f0956b">🏠 你這段住這裡</Chip> : null}
                {s.isCore && s.updatedBy ? <Chip color="#8d8198">已由旅伴調整</Chip> : null}
              </div>
              <div className="mt-1 text-sm">
                {fmtShort(s.startDate)}–{fmtShort(s.endDate)}・{s.area}・{s.nights} 夜・{fmtDual(s.priceJpy, trip.settings.exchangeRate)}
              </div>
              <div className="mt-1 flex flex-wrap gap-1 text-xs text-tb-ink-soft">
                {s.checkIn ? <span>入住 {s.checkIn}</span> : null}
                {s.checkOut ? <span>／退房 {s.checkOut}</span> : null}
                {s.notes ? <span>・{s.notes}</span> : null}
              </div>
              {(s.confirmationCode || s.pin) && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <MaskedSecret label="確認碼" value={s.confirmationCode} />
                  <MaskedSecret label="PIN" value={s.pin} />
                </div>
              )}
              {!readOnly && (
                <div className="mt-2 flex gap-2">
                  <button type="button" className="tb-btn-ghost px-2 py-1 text-xs" onClick={() => setEditing(s)}>
                    編輯
                  </button>
                  {s.isCore && s.updatedBy && s.baseline ? (
                    <ConfirmButton
                      onConfirm={() =>
                        patchTrip(
                          trip.id,
                          (t) => ({
                            ...t,
                            stays: t.stays.map((x) =>
                              x.id === s.id ? { ...x, ...s.baseline, updatedBy: undefined, updatedAt: new Date().toISOString() } : x,
                            ),
                          }),
                          `還原預設住宿 ${s.hotel}`,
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
                        (t) => ({ ...t, stays: t.stays.filter((x) => x.id !== s.id) }),
                        `刪除住宿 ${s.hotel}`,
                      )
                    }
                  >
                    🗑
                  </ConfirmButton>
                </div>
              )}
            </div>
          );
        })}
        {!readOnly ? (
          <button type="button" className="tb-btn-accent w-full" onClick={() => setEditing('new')}>
            ＋ 新增住宿
          </button>
        ) : null}
      </div>

      {editing ? <StayEditor trip={trip} stay={editing === 'new' ? null : editing} onClose={() => setEditing(null)} /> : null}
    </div>
  );
}
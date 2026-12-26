import { useState } from 'react';
import type { Trip } from '../types/models';
import { useApp } from '../store/AppStore';
import { uid } from '../lib/id';
import { MemberTag, Modal } from './ui';

const MEMBER_COLORS = ['#f0956b', '#79c1e4', '#8fd6c5', '#c58fd6', '#d6c58f'];

export function IdentityGate({ trip }: { trip: Trip }) {
  const { setCurrentMemberId, patchTrip } = useApp();
  const [mode, setMode] = useState<'pick' | 'create'>('pick');
  const [pickId, setPickId] = useState<string>('');
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [nick, setNick] = useState('');
  const [newPin, setNewPin] = useState('');
  const [start, setStart] = useState(trip.startDate);
  const [end, setEnd] = useState(trip.endDate);

  const enterAs = (memberId: string) => {
    setCurrentMemberId(memberId);
  };

  const tryPick = () => {
    const m = trip.members.find((x) => x.id === pickId);
    if (!m) {
      setErr('請選擇身分');
      return;
    }
    if (m.pin !== pin) {
      setErr('PIN 錯誤');
      return;
    }
    enterAs(m.id);
  };

  const create = () => {
    if (!nick.trim() || newPin.length < 4) {
      setErr('暱稱與 4 位數 PIN 為必填');
      return;
    }
    const id = uid('m');
    patchTrip(
      trip.id,
      (t) => ({
        ...t,
        members: [
          ...t.members,
          {
            id,
            nickname: nick.trim(),
            pin: newPin,
            color: MEMBER_COLORS[t.members.length % MEMBER_COLORS.length],
            participation: { start, end },
            isOrganizer: false,
          },
        ],
      }),
      `${nick.trim()} 加入行程（${start}～${end}）`,
    );
    enterAs(id);
  };

  return (
    <Modal title={`嗨！選擇你的身分｜${trip.name}`} onClose={() => undefined}>
      <div className="mb-3 flex gap-2">
        <button
          type="button"
          className={mode === 'pick' ? 'tb-btn-primary' : 'tb-btn-ghost'}
          onClick={() => setMode('pick')}
        >
          既有身分
        </button>
        <button
          type="button"
          className={mode === 'create' ? 'tb-btn-primary' : 'tb-btn-ghost'}
          onClick={() => setMode('create')}
        >
          新旅伴報到
        </button>
      </div>

      {mode === 'pick' ? (
        <div className="space-y-2">
          {trip.members.map((m) => (
            <button
              key={m.id}
              type="button"
              className="tb-card flex w-full items-center gap-2 p-2 text-left"
              onClick={() => {
                setPickId(m.id);
                setErr('');
              }}
              style={pickId === m.id ? { borderColor: 'var(--tb-primary)' } : undefined}
            >
              <MemberTag member={m} />
              <span className="text-xs text-tb-ink-soft">
                {m.participation ? `${m.participation.start}～${m.participation.end}` : '全程'}
              </span>
            </button>
          ))}
          <input
            className="tb-input"
            type="password"
            inputMode="numeric"
            placeholder="4 位數 PIN"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
          <button type="button" className="tb-btn-primary w-full" onClick={tryPick}>
            進入
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <input
            className="tb-input"
            placeholder="暱稱"
            value={nick}
            onChange={(e) => setNick(e.target.value)}
          />
          <input
            className="tb-input"
            type="password"
            inputMode="numeric"
            placeholder="4 位數 PIN（防誤改，非安全機制）"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
          />
          <div className="flex gap-2">
            <input className="tb-input" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            <input className="tb-input" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
          <p className="text-xs text-tb-ink-soft">
            參與起訖日期：網站會依此自動計算人數與分攤（只參與部分天數也 OK）
          </p>
          <button type="button" className="tb-btn-accent w-full" onClick={create}>
            建立身分並進入
          </button>
        </div>
      )}
      {err ? <p className="mt-2 text-sm font-bold text-tb-accent">{err}</p> : null}
    </Modal>
  );
}
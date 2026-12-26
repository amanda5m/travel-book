import { useRef, useState } from 'react';
import { useApp } from '../store/AppStore';
import type { Member, Trip } from '../types/models';
import { downloadJson, readJsonFile } from '../lib/storage/jsonBackup';
import { uid } from '../lib/id';
import { ConfirmButton, MemberTag, ReadOnlyBanner, SectionTitle } from '../components/ui';

const MEMBER_COLORS = ['#f0956b', '#79c1e4', '#8fd6c5', '#c58fd6', '#d6c58f'];

export function SettingsPage({ trip }: { trip: Trip }) {
  const { patchTrip, removeTrip, importTrips, trips, adapterMode, currentMemberId } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [nick, setNick] = useState('');
  const [pin, setPin] = useState('');
  const [copied, setCopied] = useState(false);
  const readOnly = trip.status === 'archived';
  const me = trip.members.find((m) => m.id === currentMemberId);

  const shareLink = `${window.location.origin}${window.location.pathname}#/join/${trip.shareCode}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = shareLink;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const setParticipation = (memberId: string, participation: Member['participation']) => {
    patchTrip(
      trip.id,
      (t) => ({
        ...t,
        members: t.members.map((m) => (m.id === memberId ? { ...m, participation } : m)),
      }),
      `調整 ${trip.members.find((m) => m.id === memberId)?.nickname ?? ''} 的參與區間`,
    );
  };

  const addMember = () => {
    if (!nick.trim() || pin.length < 4) return;
    patchTrip(
      trip.id,
      (t) => ({
        ...t,
        members: [
          ...t.members,
          {
            id: uid('m'),
            nickname: nick.trim(),
            pin,
            color: MEMBER_COLORS[t.members.length % MEMBER_COLORS.length],
            participation: { start: trip.startDate, end: trip.endDate },
            isOrganizer: false,
          },
        ],
      }),
      `${nick.trim()} 加入行程`,
    );
    setNick('');
    setPin('');
  };

  const onImport = async (file: File) => {
    try {
      const incoming = await readJsonFile(file);
      importTrips(incoming);
    } catch (e) {
      alert(e instanceof Error ? e.message : '匯入失敗');
    }
  };

  return (
    <div>
      {readOnly ? <ReadOnlyBanner /> : null}
      <SectionTitle hint="核心設定">行程設定</SectionTitle>
      <div className="tb-card space-y-3 p-3">
        <label className="block">
          <span className="tb-label">行程名稱</span>
          <input
            className="tb-input"
            value={trip.name}
            disabled={readOnly}
            onChange={(e) => patchTrip(trip.id, (t) => ({ ...t, name: e.target.value }))}
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="tb-label">狀態</span>
            <select
              className="tb-input"
              value={trip.status}
              onChange={(e) =>
                patchTrip(trip.id, (t) => ({ ...t, status: e.target.value as Trip['status'] }), `行程狀態改為 ${e.target.value}`)
              }
            >
              <option value="planning">籌備中</option>
              <option value="active">進行中</option>
              <option value="archived">已封存（唯讀）</option>
            </select>
          </label>
          <label className="block">
            <span className="tb-label">編輯 PIN（解鎖確認碼用）</span>
            <input
              className="tb-input"
              value={trip.editPin}
              disabled={readOnly}
              onChange={(e) => patchTrip(trip.id, (t) => ({ ...t, editPin: e.target.value }))}
            />
          </label>
        </div>
        <label className="block">
          <span className="tb-label">預設匯率（1 日幣＝？台幣，可隨時修改）</span>
          <input
            className="tb-input"
            type="number"
            step="0.001"
            value={trip.settings.exchangeRate}
            disabled={readOnly}
            onChange={(e) =>
              patchTrip(trip.id, (t) => ({
                ...t,
                settings: { ...t.settings, exchangeRate: Number(e.target.value) || 0 },
              }))
            }
          />
        </label>
        <div>
          <span className="tb-label">分享連結（給中途加入的旅伴）</span>
          <div className="flex gap-2">
            <input className="tb-input flex-1" readOnly value={shareLink} />
            <button type="button" className="tb-btn-primary" onClick={copyLink}>
              {copied ? '✅ 已複製' : '複製'}
            </button>
          </div>
        </div>
        <label className="block">
          <span className="tb-label">IC 卡／票券提醒</span>
          <textarea
            className="tb-input"
            rows={3}
            value={trip.travelNotes}
            disabled={readOnly}
            onChange={(e) => patchTrip(trip.id, (t) => ({ ...t, travelNotes: e.target.value }))}
          />
        </label>
      </div>

      <SectionTitle hint="參與區間決定分攤與「只看我」篩選">成員管理</SectionTitle>
      <div className="space-y-2">
        {trip.members.map((m) => (
          <div key={m.id} className="tb-card p-3">
            <div className="mb-2 flex items-center gap-2">
              <MemberTag member={m} />
              {m.isOrganizer ? <span className="text-xs font-bold text-tb-accent">主揪</span> : null}
              <span className="flex-1" />
              {m.id === currentMemberId ? (
                <span className="text-xs text-tb-ink-soft">（你）</span>
              ) : (
                <ConfirmButton
                  onConfirm={() =>
                    patchTrip(
                      trip.id,
                      (t) => ({ ...t, members: t.members.filter((x) => x.id !== m.id) }),
                      `移除成員 ${m.nickname}`,
                    )
                  }
                >
                  移除
                </ConfirmButton>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                className="tb-input"
                type="date"
                value={m.participation?.start ?? trip.startDate}
                disabled={readOnly}
                onChange={(e) => setParticipation(m.id, { start: e.target.value, end: m.participation?.end ?? trip.endDate })}
              />
              <span className="text-xs">～</span>
              <input
                className="tb-input"
                type="date"
                value={m.participation?.end ?? trip.endDate}
                disabled={readOnly}
                onChange={(e) => setParticipation(m.id, { start: m.participation?.start ?? trip.startDate, end: e.target.value })}
              />
              <button
                type="button"
                className="tb-btn-ghost px-2 py-1 text-xs"
                disabled={readOnly || m.participation === null}
                onClick={() => setParticipation(m.id, null)}
              >
                全程
              </button>
            </div>
          </div>
        ))}
        {readOnly ? null : (
          <div className="tb-card-dashed space-y-2 p-3">
            <div className="flex gap-2">
              <input className="tb-input" placeholder="新成員暱稱" value={nick} onChange={(e) => setNick(e.target.value)} />
              <input
                className="tb-input"
                type="password"
                placeholder="PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />
            </div>
            <button type="button" className="tb-btn-primary w-full" onClick={addMember}>
              ＋ 新增成員
            </button>
          </div>
        )}
      </div>

      <SectionTitle hint="備份／離線／換裝置">資料</SectionTitle>
      <div className="tb-card grid grid-cols-2 gap-2 p-3">
        <button type="button" className="tb-btn-ghost" onClick={() => downloadJson([trip], `${trip.slug}-trip.json`)}>
          匯出本行程 JSON
        </button>
        <button type="button" className="tb-btn-ghost" onClick={() => downloadJson(trips)}>
          匯出全部行程
        </button>
        <button type="button" className="tb-btn-ghost" onClick={() => fileRef.current?.click()}>
          匯入 JSON
        </button>
        <ConfirmButton
          onConfirm={() => {
            removeTrip(trip.id);
          }}
          confirmLabel="確定刪除行程？"
        >
          🗑 刪除此行程
        </ConfirmButton>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onImport(f);
            e.target.value = '';
          }}
        />
      </div>
      <p className="mt-2 text-xs text-tb-ink-soft">
        同步模式：{adapterMode === 'supabase' ? '☁️ Supabase 雲端即時同步' : '💾 本地 localStorage（離線可用）'}
        {adapterMode === 'local'
          ? '。設定 .env 的 VITE_SUPABASE_URL／VITE_SUPABASE_ANON_KEY 後即切換雲端。'
          : ''}
      </p>

      <SectionTitle hint="最後修改人與時間">變更紀錄</SectionTitle>
      <div className="tb-card p-3">
        {[...trip.activity].reverse().slice(0, 20).map((a) => (
          <div key={a.id} className="border-b border-tb-ice py-1.5 text-xs last:border-0">
            <span className="font-bold">
              {trip.members.find((m) => m.id === a.by)?.nickname ?? '系統'}
            </span>
            <span className="text-tb-ink-soft">
              ・{a.at.slice(0, 16).replace('T', '')}・{a.message}
            </span>
          </div>
        ))}
        {trip.activity.length === 0 ? <p className="text-xs text-tb-ink-soft">尚無紀錄</p> : null}
      </div>

      {me ? (
        <p className="mt-4 text-center text-[11px] text-tb-ink-soft">
          目前身分：{me.nickname}（{me.participation ? `${me.participation.start}～${me.participation.end}` : '全程'}）
        </p>
      ) : null}
    </div>
  );
}
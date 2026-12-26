import { useMemo, useState } from 'react';
import { useApp } from '../store/AppStore';
import type { Expense, ExpenseCategory, Trip } from '../types/models';
import { defaultParticipantsForDate } from '../lib/split';
import { expenseTwd, fmtJpy, fmtMoney } from '../lib/currency';
import { fmtShort } from '../lib/dates';
import { EXPENSE_CATEGORY_LABEL } from '../lib/labels';
import { uid } from '../lib/id';
import { Chip, ConfirmButton, Field, MemberTag, Modal, ReadOnlyBanner, SectionTitle } from '../components/ui';

const CATEGORIES: ExpenseCategory[] = ['food', 'stay', 'ticket', 'souvenir', 'transport', 'custom'];

function ExpenseEditor({ trip, expense, onClose }: { trip: Trip; expense: Expense | null; onClose: () => void }) {
  const { patchTrip, currentMemberId } = useApp();
  const defaultDate = (() => {
    const today = new Date().toISOString().slice(0, 10);
    return today >= trip.startDate && today <= trip.endDate ? today : trip.startDate;
  })();
  const [draft, setDraft] = useState<Expense>(
    expense ?? {
      id: uid('ex'),
      date: defaultDate,
      item: '',
      category: 'food',
      customCategory: '',
      amount: 0,
      currency: 'JPY',
      payerId: currentMemberId ?? trip.members[0]?.id ?? '',
      participantIds: defaultParticipantsForDate(trip, defaultDate),
      scope: 'group',
      ownerId: currentMemberId,
      isPaid: true,
      note: '',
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
    if (!draft.item.trim() || !draft.amount) return;
    patchTrip(
      trip.id,
      (t) => ({
        ...t,
        expenses: expense
          ? t.expenses.map((x) => (x.id === draft.id ? { ...draft, updatedBy: currentMemberId ?? undefined, updatedAt: new Date().toISOString() } : x))
          : [...t.expenses, draft],
      }),
      expense ? `修改花費「${draft.item}」` : `新增花費「${draft.item}」`,
    );
    onClose();
  };

  const preview = fmtMoney(draft.currency === 'TWD' ? draft.amount : draft.amount * trip.settings.exchangeRate);

  return (
    <Modal title={expense ? '編輯花費' : '新增花費'} onClose={onClose}>
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Field label="日期">
            <input className="tb-input" type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
          </Field>
          <Field label="分類">
            <select
              className="tb-input"
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value as ExpenseCategory })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {EXPENSE_CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        {draft.category === 'custom' ? (
          <Field label="自訂分類名稱">
            <input className="tb-input" value={draft.customCategory} onChange={(e) => setDraft({ ...draft, customCategory: e.target.value })} />
          </Field>
        ) : null}
        <Field label="項目">
          <input className="tb-input" value={draft.item} onChange={(e) => setDraft({ ...draft, item: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="金額">
            <input
              className="tb-input"
              type="number"
              value={draft.amount || ''}
              onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) || 0 })}
            />
          </Field>
          <Field label="幣別">
            <select
              className="tb-input"
              value={draft.currency}
              onChange={(e) => setDraft({ ...draft, currency: e.target.value as Expense['currency'] })}
            >
              <option value="JPY">日幣 JPY</option>
              <option value="TWD">台幣 TWD</option>
            </select>
          </Field>
        </div>
        <p className="text-xs text-tb-ink-soft">
          依設定匯率換算：≈ {preview}（1 JPY = {trip.settings.exchangeRate} TWD）
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Field label="付款人">
            <select className="tb-input" value={draft.payerId} onChange={(e) => setDraft({ ...draft, payerId: e.target.value })}>
              {trip.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nickname}
                </option>
              ))}
            </select>
          </Field>
          <Field label="分攤類型">
            <select
              className="tb-input"
              value={draft.scope}
              onChange={(e) => setDraft({ ...draft, scope: e.target.value as Expense['scope'] })}
            >
              <option value="group">共同分攤</option>
              <option value="personal">個人自付</option>
            </select>
          </Field>
        </div>
        {draft.scope === 'personal' ? (
          <Field label="自付人">
            <select className="tb-input" value={draft.ownerId ?? ''} onChange={(e) => setDraft({ ...draft, ownerId: e.target.value || null })}>
              {trip.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nickname}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <div>
            <span className="tb-label">分攤對象／參與者（預設＝當日有參與區間的成員）</span>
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
        )}
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={draft.isPaid} onChange={(e) => setDraft({ ...draft, isPaid: e.target.checked })} />
          已付款
        </label>
        <Field label="備註">
          <input className="tb-input" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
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

export function LedgerPage({ trip }: { trip: Trip }) {
  const { patchTrip } = useApp();
  const [editing, setEditing] = useState<Expense | null | 'new'>(null);
  const readOnly = trip.status === 'archived';
  const list = useMemo(() => [...trip.expenses].sort((a, b) => b.date.localeCompare(a.date)), [trip.expenses]);
  const total = useMemo(
    () => trip.expenses.reduce((sum, e) => sum + expenseTwd(e, trip), 0),
    [trip.expenses, trip],
  );

  return (
    <div>
      {readOnly ? <ReadOnlyBanner /> : null}
      <SectionTitle hint={`共 ${trip.expenses.length} 筆・合計約 ${fmtMoney(total)}`}>記帳</SectionTitle>
      {!readOnly ? (
        <button type="button" className="tb-btn-accent mb-3 w-full" onClick={() => setEditing('new')}>
          ＋ 新增花費
        </button>
      ) : null}
      <div className="space-y-2">
        {list.map((e) => (
          <div key={e.id} className="tb-card p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-black">{e.item}</span>
              <Chip>{e.category === 'custom' ? e.customCategory || '自訂' : EXPENSE_CATEGORY_LABEL[e.category]}</Chip>
              <Chip color={e.isPaid ? '#379680' : '#f0956b'}>{e.isPaid ? '已付' : '未付'}</Chip>
            </div>
            <div className="mt-1 text-sm">
              {fmtShort(e.date)}・{e.currency === 'JPY' ? fmtJpy(e.amount) : fmtMoney(e.amount)}
              <span className="text-xs text-tb-ink-soft">（≈{fmtMoney(expenseTwd(e, trip))}）</span>
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-tb-ink-soft">
              付款人 <MemberTag member={trip.members.find((m) => m.id === e.payerId)} />
            </div>
            {!readOnly && (
              <div className="mt-2 flex gap-2">
                <button type="button" className="tb-btn-ghost px-2 py-1 text-xs" onClick={() => setEditing(e)}>
                  編輯
                </button>
                <ConfirmButton
                  onConfirm={() =>
                    patchTrip(
                      trip.id,
                      (t) => ({ ...t, expenses: t.expenses.filter((x) => x.id !== e.id) }),
                      `刪除花費「${e.item}」`,
                    )
                  }
                >
                  🗑
                </ConfirmButton>
              </div>
            )}
          </div>
        ))}
        {list.length === 0 ? (
          <div className="tb-card-dashed p-6 text-center text-sm text-tb-ink-soft">尚無花費紀錄</div>
        ) : null}
      </div>
      {editing ? <ExpenseEditor trip={trip} expense={editing === 'new' ? null : editing} onClose={() => setEditing(null)} /> : null}
    </div>
  );
}
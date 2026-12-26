import { useMemo, useState } from 'react';
import { useApp } from '../store/AppStore';
import { navigate } from '../store/useHashRoute';
import type { Trip } from '../types/models';
import { computeBalances, expenseTotals } from '../lib/split';
import { expenseTwd, fmtJpy, fmtMoney } from '../lib/currency';
import { fmtShort } from '../lib/dates';
import { EXPENSE_CATEGORY_LABEL } from '../lib/labels';
import { Chip, MemberTag, ReadOnlyBanner, SectionTitle } from '../components/ui';

export function ExpensesPage({ trip }: { trip: Trip }) {
  const { currentMemberId } = useApp();
  const [singleView, setSingleView] = useState(false);
  const readOnly = trip.status === 'archived';
  const me = trip.members.find((m) => m.id === currentMemberId);
  const totals = useMemo(() => expenseTotals(trip), [trip]);
  const balances = useMemo(() => computeBalances(trip), [trip]);

  const visibleExpenses = useMemo(() => {
    const list = [...trip.expenses].sort((a, b) => b.date.localeCompare(a.date));
    if (!singleView || !me) return list;
    return list.filter(
      (e) => e.payerId === me.id || e.ownerId === me.id || e.participantIds.includes(me.id),
    );
  }, [trip.expenses, singleView, me]);

  return (
    <div>
      {readOnly ? <ReadOnlyBanner /> : null}
      <SectionTitle hint={`匯率 1 JPY = ${trip.settings.exchangeRate} TWD（設定頁可改）`}>總支出</SectionTitle>
      <div className="grid grid-cols-3 gap-2">
        <div className="tb-card p-3 text-center">
          <div className="text-xs text-tb-ink-soft">總計</div>
          <div className="text-base font-black">{fmtMoney(totals.all)}</div>
        </div>
        <div className="tb-card p-3 text-center">
          <div className="text-xs text-tb-ink-soft">已付</div>
          <div className="text-base font-black" style={{ color: '#379680' }}>
            {fmtMoney(totals.paid)}
          </div>
        </div>
        <div className="tb-card p-3 text-center">
          <div className="text-xs text-tb-ink-soft">未付</div>
          <div className="text-base font-black" style={{ color: '#f0956b' }}>
            {fmtMoney(totals.unpaid)}
          </div>
        </div>
      </div>

      <div className="mb-2 mt-3 flex items-center justify-between">
        <div className="flex gap-1">
          <button
            type="button"
            className={singleView ? 'tb-btn-ghost px-2 py-1 text-xs' : 'tb-btn-primary px-2 py-1 text-xs'}
            onClick={() => setSingleView(false)}
          >
            全團視角
          </button>
          <button
            type="button"
            className={singleView ? 'tb-btn-primary px-2 py-1 text-xs' : 'tb-btn-ghost px-2 py-1 text-xs'}
            onClick={() => setSingleView(true)}
          >
            單人視角
          </button>
        </div>
        <button type="button" className="tb-btn-accent px-2 py-1 text-xs" onClick={() => navigate(`t/${trip.id}/ledger`)}>
          ＋ 新增花費（記帳）
        </button>
      </div>

      {!singleView ? (
        <>
          <div className="tb-card mb-3 p-3">
            <div className="mb-1 text-xs font-black text-tb-ink-soft">每人應付／已付／差額（依參與區間自動分攤）</div>
            {balances.map((b) => {
              const m = trip.members.find((x) => x.id === b.memberId);
              return (
                <div key={b.memberId} className="flex items-center gap-2 border-b border-tb-ice py-1.5 text-sm last:border-0">
                  <MemberTag member={m} />
                  <span className="flex-1 text-xs text-tb-ink-soft">
                    已付 {fmtMoney(b.paid)}・應付 {fmtMoney(b.owed)}
                  </span>
                  <span
                    className="font-black"
                    style={{ color: b.balance >= 0 ? '#379680' : '#f0956b' }}
                  >
                    {b.balance >= 0 ? `+${fmtMoney(b.balance)}` : fmtMoney(b.balance)}
                  </span>
                </div>
              );
            })}
            <p className="mt-1 text-[11px] text-tb-ink-soft">
              差額正數＝別人欠他；負數＝他欠大家。僅計算分攤帳，個人自付不列入。
            </p>
          </div>
        </>
      ) : null}

      <SectionTitle hint={singleView ? '與我相關' : '全部明細'}>花費明細</SectionTitle>
      <div className="space-y-2">
        {visibleExpenses.map((e) => (
          <div key={e.id} className="tb-card p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-black">{e.item}</span>
              <Chip>{e.category === 'custom' ? e.customCategory || '自訂' : EXPENSE_CATEGORY_LABEL[e.category]}</Chip>
              <Chip color={e.isPaid ? '#379680' : '#f0956b'}>{e.isPaid ? '已付' : '未付'}</Chip>
              <Chip color={e.scope === 'group' ? '#2e7ea6' : '#8d8198'}>
                {e.scope === 'group' ? '共同分攤' : '個人自付'}
              </Chip>
            </div>
            <div className="mt-1 text-sm">
              {fmtShort(e.date)}・{e.currency === 'JPY' ? fmtJpy(e.amount) : fmtMoney(e.amount)}
              <span className="text-xs text-tb-ink-soft">
                （≈{fmtMoney(expenseTwd(e, trip))}）
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1 text-xs text-tb-ink-soft">
              <span>付款人</span>
              <MemberTag member={trip.members.find((m) => m.id === e.payerId)} />
              {e.participantIds.length > 0 ? (
                <>
                  <span>分攤</span>
                  {e.participantIds.map((id) => (
                    <MemberTag key={id} member={trip.members.find((m) => m.id === id)} />
                  ))}
                </>
              ) : null}
            </div>
            {e.note ? <p className="mt-1 text-xs text-tb-ink-soft">📝 {e.note}</p> : null}
          </div>
        ))}
        {visibleExpenses.length === 0 ? (
          <div className="tb-card-dashed p-6 text-center text-sm text-tb-ink-soft">沒有符合的花費</div>
        ) : null}
      </div>
    </div>
  );
}
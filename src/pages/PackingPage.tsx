import { useState } from 'react';
import { useApp } from '../store/AppStore';
import type { PackingItem, Trip } from '../types/models';
import { uid } from '../lib/id';
import { Chip, ConfirmButton, Field, MemberTag, Modal, ReadOnlyBanner, SectionTitle } from '../components/ui';

function ItemEditor({ trip, item, onClose }: { trip: Trip; item: PackingItem | null; onClose: () => void }) {
  const { patchTrip, currentMemberId } = useApp();
  const [draft, setDraft] = useState<PackingItem>(
    item ?? {
      id: uid('pk'),
      scope: 'shared',
      ownerId: null,
      label: '',
      category: '通用',
      note: '',
      checkedBy: [],
    },
  );

  const save = () => {
    if (!draft.label.trim()) return;
    const final =
      draft.scope === 'personal'
        ? { ...draft, ownerId: currentMemberId }
        : { ...draft, ownerId: null };
    patchTrip(
      trip.id,
      (t) => ({
        ...t,
        packing: item
          ? t.packing.map((x) => (x.id === final.id ? final : x))
          : [...t.packing, final],
      }),
      item ? `修改行李「${final.label}」` : `新增行李「${final.label}」`,
    );
    onClose();
  };

  return (
    <Modal title={item ? '編輯物品' : '新增物品'} onClose={onClose}>
      <div className="space-y-2">
        <Field label="物品名稱">
          <input className="tb-input" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="範圍">
            <select
              className="tb-input"
              value={draft.scope}
              onChange={(e) => setDraft({ ...draft, scope: e.target.value as PackingItem['scope'] })}
            >
              <option value="shared">共用物品</option>
              <option value="personal">個人物品</option>
            </select>
          </Field>
          <Field label="分類">
            <input className="tb-input" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
          </Field>
        </div>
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

export function PackingPage({ trip }: { trip: Trip }) {
  const { patchTrip, currentMemberId } = useApp();
  const [editing, setEditing] = useState<PackingItem | null | 'new'>(null);
  const readOnly = trip.status === 'archived';
  const me = trip.members.find((m) => m.id === currentMemberId);

  const toggleCheck = (item: PackingItem) => {
    if (!me || readOnly) return;
    patchTrip(
      trip.id,
      (t) => ({
        ...t,
        packing: t.packing.map((x) =>
          x.id === item.id
            ? {
                ...x,
                checkedBy: x.checkedBy.includes(me.id)
                  ? x.checkedBy.filter((id) => id !== me.id)
                  : [...x.checkedBy, me.id],
              }
            : x,
        ),
      }),
      undefined,
    );
  };

  const renderRow = (item: PackingItem) => {
    const checked = me ? item.checkedBy.includes(me.id) : false;
    const canEdit =
      !readOnly && (item.scope === 'shared' || item.ownerId === currentMemberId);
    return (
      <div key={item.id} className="tb-card flex items-center gap-2 p-2">
        <button
          type="button"
          className="flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-black"
          style={{
            borderColor: checked ? '#379680' : 'var(--tb-ice)',
            background: checked ? '#379680' : 'white',
            color: 'white',
          }}
          onClick={() => toggleCheck(item)}
          title={checked ? '取消勾選' : '我已準備'}
        >
          {checked ? '✓' : ''}
        </button>
        <span className={checked ? 'text-sm line-through opacity-60' : 'text-sm font-bold'}>{item.label}</span>
        {item.scope === 'personal' ? <MemberTag member={trip.members.find((m) => m.id === item.ownerId)} /> : null}
        <span className="flex-1" />
        {item.note ? <span className="text-[11px] text-tb-ink-soft">{item.note}</span> : null}
        {canEdit ? (
          <>
            <button type="button" className="tb-btn-ghost px-2 py-1 text-[11px]" onClick={() => setEditing(item)}>
              改
            </button>
            <ConfirmButton
              onConfirm={() =>
                patchTrip(
                  trip.id,
                  (t) => ({ ...t, packing: t.packing.filter((x) => x.id !== item.id) }),
                  `刪除行李「${item.label}」`,
                )
              }
            >
              🗑
            </ConfirmButton>
          </>
        ) : null}
      </div>
    );
  };

  const shared = trip.packing.filter((p) => p.scope === 'shared');
  const personal = trip.packing.filter((p) => p.scope === 'personal');

  return (
    <div>
      {readOnly ? <ReadOnlyBanner /> : null}
      <SectionTitle hint="多人共編・各自勾選">共用物品</SectionTitle>
      <div className="space-y-2">
        {shared.map(renderRow)}
        {shared.length === 0 ? <p className="text-sm text-tb-ink-soft">尚無共用物品</p> : null}
      </div>

      <SectionTitle hint={me ? `${me.nickname} 的個人清單` : '個人物品'}>個人物品</SectionTitle>
      <div className="space-y-2">
        {personal.map(renderRow)}
        {personal.length === 0 ? <p className="text-sm text-tb-ink-soft">尚無個人物品</p> : null}
      </div>

      {!readOnly ? (
        <div className="mt-3 flex gap-2">
          <button type="button" className="tb-btn-accent flex-1" onClick={() => setEditing('new')}>
            ＋ 新增物品
          </button>
          <Chip>共 {trip.packing.length} 項</Chip>
        </div>
      ) : null}
      {editing ? <ItemEditor trip={trip} item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} /> : null}
    </div>
  );
}
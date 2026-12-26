import { useState, type ReactNode } from 'react';
import type { Member } from '../types/models';

export function Chip({
  color,
  children,
  title,
}: {
  color?: string;
  children: ReactNode;
  title?: string;
}) {
  return (
    <span
      className="tb-chip"
      title={title}
      style={
        color
          ? { background: `${color}22`, color, border: `1px solid ${color}66` }
          : { background: 'var(--tb-ice)', color: 'var(--tb-primary-deep)' }
      }
    >
      {children}
    </span>
  );
}

export function MemberTag({ member }: { member: Member | undefined }) {
  if (!member) return <Chip color="#999">？</Chip>;
  return (
    <Chip color={member.color} title={member.nickname}>
      {member.nickname}
    </Chip>
  );
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-2 mt-4 flex items-baseline gap-2">
      <h2 className="text-base font-black text-tb-ink">{children}</h2>
      {hint ? <span className="text-xs text-tb-ink-soft">{hint}</span> : null}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="tb-label">{label}</span>
      {children}
    </label>
  );
}

/** 確認碼/PIN：預設遮蔽，點擊才顯示；一鍵複製 */
export function MaskedSecret({ label, value }: { label: string; value: string }) {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <span className="inline-flex items-center gap-1 rounded-tb border-2 border-tb-ice bg-tb-snow px-2 py-1 text-xs">
      <span className="font-bold text-tb-ink-soft">{label}</span>
      <button
        type="button"
        className="font-mono font-bold text-tb-primary-deep"
        onClick={() => setShow((s) => !s)}
        title={show ? '點擊遮蔽' : '點擊顯示'}
      >
        {show ? value : '••••••'}
      </button>
      <button type="button" onClick={copy} className="text-tb-ink-soft" title="複製">
        {copied ? '✅' : '📋'}
      </button>
    </span>
  );
}

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center">
      <div className="tb-card max-h-[85vh] w-full max-w-lg overflow-y-auto p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-black">{title}</h3>
          <button type="button" className="tb-btn-ghost px-2 py-1" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** 兩段式確認（避免誤刪） */
export function ConfirmButton({
  onConfirm,
  children,
  confirmLabel = '確定？',
}: {
  onConfirm: () => void;
  children: ReactNode;
  confirmLabel?: string;
}) {
  const [armed, setArmed] = useState(false);
  return (
    <button
      type="button"
      className={armed ? 'tb-btn-accent rounded-tb px-2 py-1 text-xs' : 'tb-btn-ghost px-2 py-1 text-xs'}
      onClick={() => {
        if (armed) {
          onConfirm();
          setArmed(false);
        } else {
          setArmed(true);
          setTimeout(() => setArmed(false), 2500);
        }
      }}
    >
      {armed ? confirmLabel : children}
    </button>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="tb-card-dashed p-6 text-center text-sm text-tb-ink-soft">{children}</div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className="flex items-center gap-2 text-sm font-bold"
      onClick={() => onChange(!checked)}
    >
      <span
        className="inline-flex h-5 w-9 items-center rounded-full border-2 px-0.5"
        style={{
          borderColor: checked ? 'var(--tb-primary-deep)' : 'var(--tb-ice)',
          background: checked ? 'var(--tb-primary)' : 'white',
        }}
      >
        <span
          className="h-3.5 w-3.5 rounded-full bg-white shadow"
          style={{ transform: checked ? 'translateX(14px)' : 'translateX(0)', transition: 'transform .15s' }}
        />
      </span>
      {label}
    </button>
  );
}

export function ReadOnlyBanner() {
  return (
    <div className="tb-card-dashed mb-3 p-3 text-center text-sm font-bold text-tb-dusk-deep">
      🔒 此行程已封存唯讀：所有內容鎖定防誤改
    </div>
  );
}
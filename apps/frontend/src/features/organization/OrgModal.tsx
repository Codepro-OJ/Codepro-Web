import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/** The organization pages' own overlay (.org-modal-overlay). Render it only while open. */
export function OrgModal({ title, onClose, children, boxStyle, subtitle, closeStyle }: {
  title: ReactNode; onClose: () => void; children: ReactNode; boxStyle?: CSSProperties;
  subtitle?: ReactNode; closeStyle?: CSSProperties;
}) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    (box.current?.querySelector('input, select, textarea') as HTMLElement | null || box.current)?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close.current(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, []);
  return (
    <div className="org-modal-overlay open" onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={box} className="org-modal-box" style={boxStyle} role="dialog" aria-modal="true" aria-labelledby="orgModalTitle" tabIndex={-1}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h3 id="orgModalTitle" style={{ margin: 0, color: 'var(--color-text)', fontSize: '1.15rem' }}>{title}</h3>
            {subtitle}
          </div>
          <button type="button" aria-label="Đóng" onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: '1.3rem', cursor: 'pointer', ...closeStyle }}>&times;</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Cancel + submit row used at the bottom of every organization form. */
export function ModalActions({ onCancel, busy, label, busyLabel = 'Đang xử lý...', style, submitStyle }: {
  onCancel: () => void; busy: boolean; label: string; busyLabel?: string; style?: CSSProperties; submitStyle?: CSSProperties;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem', ...style }}>
      <button type="button" onClick={onCancel} className="btn-org-outline">Hủy</button>
      <button type="submit" className="btn-org-cta" style={submitStyle} disabled={busy}>{busy ? busyLabel : label}</button>
    </div>
  );
}

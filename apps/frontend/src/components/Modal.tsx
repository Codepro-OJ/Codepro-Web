import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/** Overlay that closes on Escape or a click outside the card. Render it only while open. */
export function Modal({ label, onClose, children, className = 'modal-card', style }: {
  label: string; onClose: () => void; children: ReactNode; className?: string; style?: CSSProperties;
}) {
  const card = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    card.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close.current(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, []);
  return (
    <div className="modal-overlay" style={{ display: 'flex', zIndex: 10000 }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={card} className={className} style={style} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div>
    </div>
  );
}

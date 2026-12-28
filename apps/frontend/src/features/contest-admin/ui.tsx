import type { ReactNode } from 'react';
import type { ApiError } from '@/lib/api';
import { loginUrl } from '@/lib/auth';
import { Modal } from '@/components/Modal';

/** One full-width table row for loading, empty and error states. */
export function MessageRow({ cols, error, children, padding = '2.5rem' }: {
  cols: number; error?: ApiError | null; children?: ReactNode; padding?: string;
}) {
  return (
    <tr>
      <td colSpan={cols} role={error ? 'alert' : undefined} style={{ textAlign: 'center', padding, color: error ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
        {error ? <ErrorText error={error} /> : children}
      </td>
    </tr>
  );
}

export function ErrorText({ error }: { error: ApiError }) {
  return <>⚠ {error.message}{error.status === 401 && <> <a href={loginUrl()}>Đăng nhập</a></>}</>;
}

/** The legacy .ca-modal-box with its title bar and × button, on the shared Modal. */
export function CaModal({ title, onClose, maxWidth, titleColor = 'var(--color-text)', children }: {
  title: string; onClose: () => void; maxWidth?: number; titleColor?: string; children: ReactNode;
}) {
  return (
    <Modal label={title} onClose={onClose} className="ca-modal-box" style={maxWidth ? { maxWidth } : undefined}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h3 style={{ margin: 0, color: titleColor, fontSize: '1.15rem' }}>{title}</h3>
        <button type="button" className="ca-modal-close" onClick={onClose} aria-label="Đóng">×</button>
      </div>
      {children}
    </Modal>
  );
}

export const small = { padding: '.28rem .6rem', fontSize: '.76rem' } as const;

import { useState, type FormEvent } from 'react';
import { api, ApiError, useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Khiếu nại quyết định kỳ thi | CodeProOJ',
  css: ['/frontend/css/global/variables.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css', '/frontend/css/pages/user-appeals.css'],
};

interface Penalty { id: number; contest: string; kind: string; reason: string; revoked: boolean }
interface Appeal { id: number; penalty_id: number; contest: string; status: string; reason: string; decision: string }

/** DRF validation errors arrive as {"error": ["..."]}, which api() cannot read. */
const errorText = (error: unknown) => {
  const body = error instanceof ApiError ? error.body : null;
  const listed = Array.isArray(body?.error) ? body.error[0] : null;
  return typeof listed === 'string' ? listed : (error as Error).message;
};

function AppealForm({ penalty, onSent, onMessage }: { penalty: Penalty; onSent: () => void; onMessage: (text: string) => void }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api('/api/v1/anti-cheat/appeals', { method: 'POST', body: { penalty_id: penalty.id, reason: reason.trim() } });
      onMessage('Đã gửi khiếu nại.');
      onSent();
    } catch (error) {
      onMessage(errorText(error));
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit}>
      <textarea required minLength={10} maxLength={4000} aria-label={`Lý do khiếu nại quyết định #${penalty.id}`} placeholder="Lý do khiếu nại (ít nhất 10 ký tự)"
        value={reason} onChange={event => setReason(event.target.value)} />
      <button type="submit" disabled={busy}>{busy ? 'Đang gửi...' : 'Gửi khiếu nại'}</button>
    </form>
  );
}

export default function AppealsPage() {
  const penalties = useApi<{ penalties: Penalty[] }>('/api/v1/anti-cheat/penalties');
  const appeals = useApi<{ appeals: Appeal[] }>('/api/v1/anti-cheat/appeals');
  const [message, setMessage] = useState('');
  const error = penalties.error || appeals.error;
  const loaded = penalties.data && appeals.data;
  const appealList = appeals.data?.appeals || [];
  const reload = () => { void penalties.reload(); void appeals.reload(); };

  return (
    <main className="appeals-wrap">
      <a href="/settings">← Cài đặt tài khoản</a>
      <h1>Quyết định và khiếu nại kỳ thi</h1>
      <p>Chỉ bạn và quản trị viên có quyền mới xem được quyết định của bạn. Hãy nêu lý do cụ thể nếu muốn yêu cầu xem xét lại.</p>
      <p role="status">{error ? `Không tải được dữ liệu: ${error.message}` : message}</p>
      <section className="appeals-panel">
        <h2>Quyết định xử lý</h2>
        {!loaded ? (error ? null : 'Đang tải...') : !penalties.data!.penalties.length ? 'Không có quyết định xử lý.'
          : penalties.data!.penalties.map(penalty => (
            <div key={penalty.id} className="appeals-item">
              <strong translate="no">{`${penalty.contest} · ${penalty.kind} · #${penalty.id}${penalty.revoked ? ' (đã thu hồi)' : ''}`}</strong>
              <p>{penalty.reason}</p>
              {/* The server accepts one appeal per decision, whatever its status. */}
              {!penalty.revoked && !appealList.some(appeal => appeal.penalty_id === penalty.id) && <AppealForm penalty={penalty} onSent={reload} onMessage={setMessage} />}
            </div>
          ))}
      </section>
      <section className="appeals-panel">
        <h2>Khiếu nại đã gửi</h2>
        {!loaded ? (error ? null : 'Đang tải...') : !appealList.length ? 'Chưa có khiếu nại.'
          : appealList.map(appeal => (
            <div key={appeal.id} className="appeals-item">
              <strong translate="no">{`${appeal.contest} · #${appeal.id} · ${appeal.status}`}</strong>
              <p>{appeal.reason}</p>
              <p>{appeal.decision || 'Đang chờ xem xét.'}</p>
            </div>
          ))}
      </section>
    </main>
  );
}

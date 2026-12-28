import { useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, caApi, useAction, type Envelope } from '@/features/contest-admin/model';
import { CaModal, MessageRow, small } from '@/features/contest-admin/ui';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = { title: 'Quản Lý Thí Sinh | Contest Admin', css: CA_CSS };

interface Participant {
  id: number; username: string; display_name: string; rating: number; rank: number | '-';
  score: number; status: 'Active' | 'Banned'; submissions_count: number;
}

function ParticipantsContent({ contestKey }: { contestKey: string }) {
  const path = caApi(contestKey, '/participants');
  const participants = useApi<Envelope<Participant[]>>(path);
  const [modal, setModal] = useState<{ kind: 'add' } | { kind: 'ban'; username: string } | null>(null);
  const [username, setUsername] = useState('');
  const [reason, setReason] = useState('');
  const { busy, run } = useAction();
  const list = participants.data?.data;

  const act = (action: string, user: string, extra: object = {}) =>
    run(`${action}-${user}`, () => api(path, { method: 'POST', body: { action, username: user, ...extra } }));

  async function add(event: FormEvent) {
    event.preventDefault();
    if (await act('add', username.trim())) {
      setModal(null);
      setUsername('');
      void participants.reload();
    }
  }

  async function ban(event: FormEvent, user: string) {
    event.preventDefault();
    if (await act('ban', user, { reason: reason.trim() })) {
      setModal(null);
      setReason('');
    }
    void participants.reload();
  }

  async function unban(user: string) {
    if (!confirm(t(`Xác nhận gỡ cấm thi đấu cho thí sinh ${user}?`))) return;
    await act('unban', user);
    void participants.reload();
  }

  async function reset(user: string) {
    if (!confirm(t(`CẢNH BÁO: Bạn có chắc chắn muốn xóa toàn bộ bài nộp và reset điểm của ${user}?`))) return;
    await act('reset', user);
    void participants.reload();
  }

  return (
    <>
      <div className="ca-panel">
        <div className="ca-panel-header">
          <h3 className="ca-panel-title">Danh Sách Thí Sinh Tham Gia Kỳ Thi</h3>
          <div>
            <button type="button" onClick={() => setModal({ kind: 'add' })} className="ca-btn ca-btn-primary"><Icon name="plus" /> Thêm Thí Sinh</button>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="ca-table">
            <thead>
              <tr>
                <th style={{ width: 70, textAlign: 'center' }}>Hạng</th>
                <th>Tài Khoản (User)</th>
                <th style={{ textAlign: 'center' }}>Rating</th>
                <th style={{ textAlign: 'center' }}>Trạng Thái</th>
                <th style={{ textAlign: 'center' }}>Điểm Số</th>
                <th style={{ textAlign: 'center' }}>Bài Nộp</th>
                <th style={{ textAlign: 'right' }}>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {!list ? <MessageRow cols={7} error={participants.error}>Đang tải danh sách thí sinh...</MessageRow>
                : !list.length ? <MessageRow cols={7}>Chưa có thí sinh nào đăng ký tham gia kỳ thi.</MessageRow>
                  : list.map(p => (
                    <tr key={p.id}>
                      <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--color-primary)' }}>#{p.rank}</td>
                      <td>
                        <a href={`/profile/${encodeURIComponent(p.username)}`} target="_blank" rel="noopener" style={{ fontWeight: 700, color: 'var(--color-text)', textDecoration: 'none' }} translate="no">{p.username}</a>
                        <div style={{ fontSize: '.72rem', color: 'var(--color-text-muted)' }} translate="no">{p.display_name}</div>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 700, color: getTier(p.rating).color }}>{p.rating}</td>
                      <td style={{ textAlign: 'center' }}>
                        {p.status === 'Active' ? <span className="ca-badge ca-badge-running">ACTIVE</span>
                          : <span className="ca-badge ca-badge-frozen" style={{ background: 'rgba(239,68,68,.15)', color: 'var(--color-danger)', borderColor: 'rgba(239,68,68,.3)' }}>BANNED</span>}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--color-success)' }}>{p.score}</td>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{p.submissions_count}</td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {p.status === 'Active'
                          ? <button type="button" onClick={() => { setReason(''); setModal({ kind: 'ban', username: p.username }); }} className="ca-btn ca-btn-danger" style={{ ...small, marginRight: 3 }}>Cấm thi</button>
                          : <button type="button" onClick={() => unban(p.username)} disabled={busy !== null} className="ca-btn ca-btn-success" style={{ ...small, marginRight: 3 }}>Gỡ cấm</button>}
                        <button type="button" onClick={() => reset(p.username)} disabled={busy !== null} className="ca-btn ca-btn-secondary" style={small}>Reset bài</button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal?.kind === 'add' && (
        <CaModal title="Thêm Thí Sinh Vào Kỳ Thi" onClose={() => setModal(null)}>
          <form onSubmit={add}>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="add_part_user">Tên tài khoản (Username) *</label>
              <input type="text" id="add_part_user" required className="ca-input" placeholder="Nhập username thí sinh..." value={username} onChange={e => setUsername(e.target.value)} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem', marginTop: '1.5rem' }}>
              <button type="button" onClick={() => setModal(null)} className="ca-btn ca-btn-secondary">Hủy</button>
              <button type="submit" className="ca-btn ca-btn-primary" disabled={busy !== null}>{busy ? 'Đang thêm...' : 'Thêm vào kỳ thi'}</button>
            </div>
          </form>
        </CaModal>
      )}

      {modal?.kind === 'ban' && (
        <CaModal title={`Truất quyền thi đấu: ${modal.username}`} titleColor="#ef4444" onClose={() => setModal(null)}>
          <form onSubmit={event => ban(event, modal.username)}>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="ban_reason">Lý do cấm / truất quyền *</label>
              <textarea id="ban_reason" required className="ca-textarea" rows={3} placeholder="Gian lận mã nguồn, sao chép bài, vi phạm quy chế..." value={reason} onChange={e => setReason(e.target.value)} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem' }}>
              <button type="button" onClick={() => setModal(null)} className="ca-btn ca-btn-secondary">Hủy</button>
              <button type="submit" className="ca-btn ca-btn-danger" disabled={busy !== null}>{busy ? 'Đang gửi...' : 'Xác nhận cấm thi'}</button>
            </div>
          </form>
        </CaModal>
      )}
    </>
  );
}

export default function ContestParticipants() {
  return (
    <ContestAdminLayout active="participants" title="Quản Lý Thí Sinh" subtitle={key => `Danh sách thí sinh và xử lý gian lận kỳ thi ${key}`}>
      {key => <ParticipantsContent contestKey={key} />}
    </ContestAdminLayout>
  );
}

import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { ADMIN_CSS, THEME_CSS } from '@/features/admin-content/model';
import type { ApiList, Submission } from '@/features/problem/model';
import { api, useApi } from '@/lib/api';
import { formatMemory, formatTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Lịch Sử Bài Nộp (Submissions Log) | CodeProOJ Admin',
  css: [...ADMIN_CSS, ...THEME_CSS],
};

const FIELD = { background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 6, color: 'var(--color-text)', padding: '.4rem .6rem', fontSize: '.82rem', outline: 'none' };
const LABEL = { display: 'block', fontSize: '.75rem', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '.25rem' };
const VERDICTS: [string, string][] = [['all', 'Tất cả phán quyết'], ['AC', 'Accepted (AC)'], ['WA', 'Wrong Answer (WA)'], ['TLE', 'Time Limit Exceeded (TLE)'], ['MLE', 'Memory Limit Exceeded (MLE)'], ['RTE', 'Runtime Error (RTE)']];

function Row({ submission, onRejudged }: { submission: Submission; onRejudged: () => void }) {
  const [busy, setBusy] = useState(false);
  const isAC = submission.result === 'AC';
  const rejudge = async () => {
    setBusy(true);
    try {
      const body = await api(`/api/v2/rejudge/${submission.id}`, { method: 'POST' });
      alert(body?.data?.message || t(`Đã rejudge bài #${submission.id}!`));
      onRejudged();
    } catch (error) {
      alert(t(`Lỗi: ${(error as Error).message}`));
    } finally { setBusy(false); }
  };
  const date = submission.date ? new Date(submission.date).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
  return (
    <tr>
      <td><a href={`/submissions/${submission.id}`} target="_blank" rel="noopener" style={{ color: 'var(--color-primary)', fontFamily: 'monospace', fontWeight: 700 }}>{`#${submission.id}`}</a></td>
      <td><a href={`/profile/${encodeURIComponent(submission.user)}`} target="_blank" rel="noopener" translate="no" style={{ color: 'var(--color-text)', fontWeight: 600, textDecoration: 'none' }}>{submission.user}</a></td>
      <td><a href={`/problems/${encodeURIComponent(submission.problem)}`} target="_blank" rel="noopener" translate="no" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>{submission.problem}</a></td>
      <td><span className={`badge-v ${isAC ? 'bv-AC' : submission.result === 'WA' ? 'bv-WA' : 'bv-other'}`}>{submission.result || 'Pending'}</span></td>
      <td style={{ fontWeight: 700, color: isAC ? 'var(--color-success)' : 'var(--color-danger)' }}>{submission.points ?? '—'}</td>
      <td style={{ fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{formatTime(submission.time)}</td>
      <td style={{ fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{formatMemory(submission.memory)}</td>
      <td><span translate="no" style={{ fontFamily: 'monospace', fontSize: '.78rem', background: 'rgba(255,255,255,.05)', padding: '.15rem .45rem', borderRadius: 4 }}>{submission.language}</span></td>
      <td style={{ color: 'var(--color-text-dim)', fontSize: '.78rem' }}>{date}</td>
      <td style={{ textAlign: 'center', display: 'flex', gap: '.35rem', justifyContent: 'center' }}>
        <button type="button" onClick={rejudge} disabled={busy} className="btn-act" title="Chấm lại" aria-label={`Chấm lại bài #${submission.id}`}>🔄</button>
        <a href={`/submissions/${submission.id}`} target="_blank" rel="noopener" className="btn-act" title="Xem code" aria-label={`Xem code bài #${submission.id}`}>👁️</a>
      </td>
    </tr>
  );
}

export default function AdminSubmissions() {
  const list = useApi<ApiList<Submission>>('/api/v2/submissions?page_size=100', ['submissions']);
  const [verdict, setVerdict] = useState('all');
  const [problem, setProblem] = useState('');
  const [user, setUser] = useState('');
  const subs = list.data?.data.objects;
  const fProblem = problem.trim().toUpperCase();
  const fUser = user.trim().toLowerCase();
  const visible = (subs || []).filter(item => (verdict === 'all' || item.result === verdict)
    && (!fProblem || (item.problem || '').toUpperCase().includes(fProblem)) && (!fUser || (item.user || '').toLowerCase().includes(fUser)));
  const message = list.error ? `Lỗi tải bài nộp: ${list.error.message}` : !subs ? 'Đang tải danh sách bài nộp...' : !visible.length ? 'Không tìm thấy bài nộp nào phù hợp với bộ lọc.' : '';

  return (
    <AdminLayout active="/admin/submissions">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="topbar-title">
          <h1><Icon name="document" /> Toàn Bộ Lịch Sử Bài Nộp (Submissions Log)</h1>
          <p>Xem luồng bài nộp, kiểm tra mã nguồn thí sinh và thực hiện chấm lại (rejudge) trực tiếp.</p>
        </div>
      </div>

      <div style={{ background: 'var(--color-card)', border: '1px solid var(--color-border-subtle)', borderRadius: 12, padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div>
          <label htmlFor="filterVerdict" style={LABEL}>Kết quả:</label>
          <select id="filterVerdict" value={verdict} onChange={event => setVerdict(event.target.value)} style={FIELD}>
            {VERDICTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="filterProb" style={LABEL}>Mã bài toán:</label>
          <input id="filterProb" type="text" value={problem} onChange={event => setProblem(event.target.value)} placeholder="ví dụ: SUMA" style={{ ...FIELD, textTransform: 'uppercase', width: 130 }} />
        </div>
        <div>
          <label htmlFor="filterUser" style={LABEL}>Thí sinh:</label>
          <input id="filterUser" type="text" value={user} onChange={event => setUser(event.target.value)} placeholder="username..." style={{ ...FIELD, width: 130 }} />
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end' }}>
          <button type="button" onClick={() => void list.reload()} disabled={list.loading} className="btn-top btn-top-secondary" style={{ padding: '.45rem .85rem', fontSize: '.82rem' }}>Tải lại dữ liệu</button>
        </div>
      </div>

      <div className="panel-box">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-tbl">
            <thead>
              <tr>
                <th style={{ width: 70 }}>Mã #</th><th>Thí sinh</th><th>Bài toán</th><th>Phán quyết</th><th>Điểm</th>
                <th>Thời gian</th><th>Bộ nhớ</th><th>Ngôn ngữ</th><th>Thời điểm</th><th style={{ textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {message ? <tr><td colSpan={10} style={{ textAlign: 'center', padding: '3rem', color: list.error ? 'var(--color-danger)' : 'var(--color-text-dim)' }}>{message}</td></tr>
                : visible.map(item => <Row key={item.id} submission={item} onRejudged={list.reload} />)}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { ADMIN_CSS, THEME_CSS, contestPath, type ContestSummary } from '@/features/admin-content/model';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Quản Lý Kỳ Thi (Contest Manager) | CodeProOJ Admin',
  css: [...ADMIN_CSS, ...THEME_CSS],
};

type Filter = 'all' | ContestSummary['status'];
const FILTERS: [Filter, string][] = [['all', 'Tất cả'], ['ongoing', 'Đang diễn ra'], ['upcoming', 'Sắp tới'], ['ended', 'Đã kết thúc']];
const shortDate = (value?: string) => value ? new Date(value).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';

function Row({ contest, onDeleted }: { contest: ContestSummary; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false);
  const key = contestPath(contest.key);
  const run = async (question: string, path: string, method: string, fallback: string, after?: () => void) => {
    if (!confirm(t(question))) return;
    setBusy(true);
    try {
      const body = await api(path, { method });
      alert(body?.data?.message || t(fallback));
      after?.();
    } catch (error) {
      alert(t(`Lỗi: ${(error as Error).message}`));
    } finally { setBusy(false); }
  };

  return (
    <tr>
      <td><a href={`/contests/${key}`} target="_blank" rel="noopener" translate="no" style={{ color: 'var(--color-primary)', fontFamily: 'monospace', fontWeight: 700, textDecoration: 'none' }}>{contest.key}</a></td>
      <td>
        <div style={{ fontWeight: 700, color: 'var(--color-text)' }} translate="no">{contest.name}</div>
        <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{`Thời lượng: ${contest.time_limit ? `${Math.round(contest.time_limit / 60)} phút` : '—'}`}</div>
      </td>
      <td>
        <span style={{ fontFamily: 'monospace', fontSize: '.8rem', fontWeight: 700, color: 'var(--color-primary)', background: 'color-mix(in srgb, var(--color-primary) 10%, transparent)', padding: '.2rem .45rem', borderRadius: 4 }}>{(contest.format_name || 'icpc').toUpperCase()}</span>
      </td>
      <td style={{ fontSize: '.82rem', color: 'var(--color-text-secondary)' }}>
        <div>{`${shortDate(contest.start_time)} →`}</div>
        <div style={{ color: 'var(--color-text-dim)' }}>{shortDate(contest.end_time)}</div>
      </td>
      <td style={{ textAlign: 'center' }}>
        {contest.status === 'ongoing' ? <span className="badge-v bv-AC">● Đang thi</span>
          : contest.status === 'upcoming' ? <span className="badge-v bv-other">⏱ Sắp tới</span>
            : <span style={{ fontSize: '.75rem', color: 'var(--color-text-dim)', fontWeight: 700 }}>Đã kết thúc</span>}
      </td>
      <td style={{ textAlign: 'center' }}>
        <span style={{ fontSize: '.78rem', fontWeight: 700, color: contest.is_rated ? 'var(--color-success)' : 'var(--color-text-muted)' }}>{contest.is_rated ? '✓ RATED' : 'UNRATED'}</span>
      </td>
      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--color-text)' }}>{contest.participant_count || 0}</td>
      <td style={{ textAlign: 'right' }}>
        <a href={`/admin/contests/manage?key=${key}`} className="btn-act" style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)', fontWeight: 700 }} title="Quản lý toàn diện kỳ thi">Quản lý</a>
        {' '}<a href={`/admin/contests/create?key=${key}`} className="btn-act" title="Sửa kỳ thi">Sửa</a>
        {' '}<a href={`/admin/contests/${key}/anti-cheat`} className="btn-act" title="Bot chống gian lận của kỳ thi">Chống gian lận</a>
        <a href={`/contests/${key}/ranking`} target="_blank" rel="noopener" className="btn-act" style={{ marginLeft: 4 }} title="Bảng điểm"><Icon name="chart" /> Bảng điểm</a>
        <button type="button" disabled={busy} className="btn-act" style={{ marginLeft: 4 }} title="Chấm lại toàn bộ" aria-label={`Chấm lại toàn bộ ${contest.key}`}
          onClick={() => run(`Bạn có chắc chắn muốn REJUDGE toàn bộ bài nộp của kỳ thi "${contest.name}" (${contest.key})?`, `/api/v2/rejudge/contest/${key}`, 'POST', 'Đã rejudge kỳ thi thành công!')}>🔄</button>
        <button type="button" disabled={busy} className="btn-act btn-act-danger" style={{ marginLeft: 4 }} title="Xóa kỳ thi" aria-label={`Xóa kỳ thi ${contest.key}`}
          onClick={() => run(`Bạn có chắc chắn muốn XÓA kỳ thi ${contest.key}? Thao tác này không thể hoàn tác!`, `/api/v2/contest/${key}`, 'DELETE', 'Đã xóa kỳ thi thành công!', onDeleted)}>🗑️</button>
      </td>
    </tr>
  );
}

export default function AdminContests() {
  const list = useApi<{ data: { objects: ContestSummary[] } }>('/api/v2/contests?all=1', ['contests']);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const contests = list.data?.data.objects;
  const count = (id: Filter) => (contests || []).filter(contest => id === 'all' || contest.status === id).length;
  const text = search.trim().toLowerCase();
  const visible = (contests || []).filter(contest => (filter === 'all' || contest.status === filter)
    && ((contest.key || '').toLowerCase().includes(text) || (contest.name || '').toLowerCase().includes(text)));
  const message = list.error ? `Lỗi tải dữ liệu: ${list.error.message}` : !contests ? 'Đang tải danh sách kỳ thi...' : !visible.length ? 'Không tìm thấy kỳ thi nào phù hợp.' : '';

  return (
    <AdminLayout active="/admin/contests">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="topbar-title">
          <h1><Icon name="trophy" /> Quản Lý Kỳ Thi (Contest Management)</h1>
          <p>Tạo kỳ thi ICPC / IOI, cấu hình thời gian bắt đầu, đóng băng bảng điểm và gán bài tập chuẩn CodeProOJ.</p>
        </div>
        <a href="/admin/contests/create" className="btn-top btn-top-primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '.4rem' }}>Tạo kỳ thi mới</a>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '.75rem' }}>
        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
          {FILTERS.map(([id, label]) => (
            <button key={id} type="button" className="btn-act" aria-pressed={filter === id} onClick={() => setFilter(id)}
              style={filter === id ? { background: 'var(--color-primary)', color: 'var(--color-on-primary)' } : undefined}>{`${label} (${count(id)})`}</button>
          ))}
        </div>
        <input type="text" aria-label="Tìm kiếm theo tên hoặc mã kỳ thi" placeholder="Tìm kiếm theo tên hoặc mã kỳ thi..." value={search} onChange={event => setSearch(event.target.value)}
          style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'var(--color-text)', padding: '.45rem .85rem', fontSize: '.85rem', width: 280, maxWidth: '100%', outline: 'none' }} />
      </div>

      <div className="panel-box">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-tbl" style={{ minWidth: 1180 }}>
            <thead>
              <tr>
                <th style={{ width: 130 }}>Mã (Slug)</th><th>Tên kỳ thi</th><th style={{ width: 110 }}>Thể thức</th><th>Thời gian thi</th>
                <th style={{ width: 120, textAlign: 'center' }}>Trạng thái</th><th style={{ width: 90, textAlign: 'center' }}>Rating</th>
                <th style={{ width: 100, textAlign: 'center' }}>Thí sinh</th><th style={{ width: 480, textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {message ? <tr><td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: list.error ? 'var(--color-danger)' : 'var(--color-text-dim)' }}>{message}</td></tr>
                : visible.map(contest => <Row key={contest.key} contest={contest} onDeleted={list.reload} />)}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

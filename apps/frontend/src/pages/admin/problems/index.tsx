import { useEffect, useMemo, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { ADMIN_CSS, THEME_CSS, fetchAllProblems, problemPath, visibilityOf, type AdminProblem, type Visibility } from '@/features/admin-content/model';
import { memoryMb, pointsOf } from '@/features/problem/model';
import { api, ApiError } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Kho Bài Tập (Problem Management) | CodeProOJ Admin',
  css: [...ADMIN_CSS, ...THEME_CSS],
};

const FILTERS: [Visibility | 'all', string][] = [['all', 'Tất cả'], ['published', 'Đã xuất bản'], ['hidden', 'Ẩn tạm thời'], ['draft', 'Bản nháp']];
const LABEL: Record<Visibility, string> = { published: 'Công khai', hidden: 'Ẩn tạm thời', draft: 'Bản nháp' };

function Row({ problem, onChanged }: { problem: AdminProblem; onChanged: (code: string, visibility: Visibility) => void }) {
  const [busy, setBusy] = useState(false);
  const visibility = visibilityOf(problem);
  const isPub = visibility === 'published';
  const code = encodeURIComponent(problem.code);

  const toggle = async () => {
    setBusy(true);
    try {
      await api(`${problemPath(problem.code)}/${isPub ? 'unpublish' : 'publish'}`, { method: 'POST' });
      onChanged(problem.code, isPub ? 'hidden' : 'published');
    } catch (error) {
      const missing = (error as ApiError).body?.error?.checklist?.filter((item: { ok: boolean }) => !item.ok).map((item: { name: string }) => item.name).join(', ');
      alert(t(`Không thể ${isPub ? 'ẩn' : 'công khai'} ${problem.code}: ${(error as Error).message}${missing ? ` Còn thiếu: ${missing}` : ''}`));
    } finally { setBusy(false); }
  };

  const rejudge = async () => {
    if (!confirm(t(`Bạn có chắc muốn chạy REJUDGE toàn bộ bài nộp của ${problem.code}?`))) return;
    setBusy(true);
    try {
      const body = await api(`/api/v2/rejudge/problem/${code}`, { method: 'POST' });
      alert(body?.data?.message || t('Đã rejudge thành công!'));
    } catch (error) {
      alert(t(`Lỗi: ${(error as Error).message}`));
    } finally { setBusy(false); }
  };

  return (
    <tr>
      <td><a href={`/problems/${code}`} target="_blank" rel="noopener" translate="no" style={{ color: 'var(--color-primary)', fontFamily: 'monospace', fontWeight: 700, textDecoration: 'none' }}>{problem.code}</a></td>
      <td>
        <div style={{ fontWeight: 700, color: 'var(--color-text)' }} translate="no">{problem.name}</div>
        <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{problem.types?.map(type => type.name).join(', ') || 'Thuật toán'}</div>
      </td>
      <td style={{ color: 'var(--color-text-muted)', fontSize: '.82rem', fontFamily: 'monospace' }}>{`${problem.time_limit || 1}s / ${memoryMb(problem)}MB`}</td>
      <td style={{ textAlign: 'center' }}><span className={`badge-v ${isPub ? 'bv-AC' : 'bv-other'}`}>{LABEL[visibility]}</span></td>
      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--color-text)' }}>{`${pointsOf(problem)}đ`}</td>
      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5, flexWrap: 'nowrap' }}>
          <a href={`/admin/problems/create?code=${code}`} className="btn-act">Sửa</a>
          <button type="button" onClick={toggle} disabled={busy} className="btn-act" title={isPub ? 'Ẩn bài tập khỏi kho công khai' : 'Công khai bài tập'}>{isPub ? 'Ẩn tạm thời' : 'Công khai'}</button>
          <a href={`/frontend/html/admin/problems/testcases.html?code=${code}`} className="btn-act" title="Bộ test">Tests</a>
          <button type="button" onClick={rejudge} disabled={busy} className="btn-act" title="Chấm lại toàn bộ" aria-label={`Chấm lại toàn bộ ${problem.code}`}>🔄</button>
          <a href={`/problems/${code}`} target="_blank" rel="noopener" className="btn-act">Xem</a>
        </div>
      </td>
    </tr>
  );
}

export default function AdminProblems() {
  const [problems, setProblems] = useState<AdminProblem[] | null>(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Visibility | 'all'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchAllProblems(controller.signal).then(setProblems).catch(failure => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, []);

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: problems?.length || 0, published: 0, hidden: 0, draft: 0 };
    problems?.forEach(problem => { result[visibilityOf(problem)]++; });
    return result;
  }, [problems]);

  const text = search.trim().toLowerCase();
  const visible = (problems || []).filter(problem => (filter === 'all' || visibilityOf(problem) === filter)
    && (problem.code.toLowerCase().includes(text) || problem.name.toLowerCase().includes(text)));

  // The server answered: mirror the new state locally instead of reloading 1000 rows.
  const changed = (code: string, visibility: Visibility) => setProblems(list => list && list.map(problem => problem.code !== code ? problem
    : { ...problem, is_public: visibility === 'published', status: visibility === 'published' ? 'published' : 'ready' }));

  const message = error ? `⚠ Lỗi tải: ${error}` : !problems ? 'Đang tải danh sách bài tập...' : !visible.length ? 'Không tìm thấy bài tập nào.' : '';

  return (
    <AdminLayout active="/admin/problems">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="topbar-title">
          <h1>Quản Lý Kho Bài Tập (Problem Setter Studio)</h1>
          <p>Tạo đề bài, cấu hình testcase, quản lý validator, custom checker và xuất bản đề thi chuẩn CodeProOJ.</p>
        </div>
        <a href="/admin/problems/create" className="btn-top btn-top-primary" style={{ textDecoration: 'none' }}>Thêm bài tập mới</a>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '.75rem' }}>
        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
          {FILTERS.map(([id, label]) => (
            <button key={id} type="button" className="btn-act" aria-pressed={filter === id} onClick={() => setFilter(id)}
              style={filter === id ? { background: 'var(--color-primary)', color: 'var(--color-on-primary)' } : undefined}>{`${label} (${counts[id]})`}</button>
          ))}
        </div>
        <input type="text" aria-label="Tìm theo mã bài, tên bài" placeholder="Tìm theo mã bài, tên bài..." value={search} onChange={event => setSearch(event.target.value)}
          style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'var(--color-text)', padding: '.45rem .85rem', fontSize: '.85rem', width: 260, maxWidth: '100%', outline: 'none' }} />
      </div>

      <div className="panel-box">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-tbl">
            <thead>
              <tr>
                <th style={{ width: 110 }}>Mã bài</th>
                <th>Tên bài tập &amp; Chủ đề</th>
                <th style={{ width: 130 }}>Giới hạn</th>
                <th style={{ width: 110, textAlign: 'center' }}>Trạng thái</th>
                <th style={{ width: 100, textAlign: 'center' }}>Điểm</th>
                <th style={{ width: 420, minWidth: 380, textAlign: 'right', whiteSpace: 'nowrap' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {message ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: error ? 'var(--color-danger)' : 'var(--color-text-dim)' }}>{message}</td></tr>
                : visible.map(problem => <Row key={problem.code} problem={problem} onChanged={changed} />)}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

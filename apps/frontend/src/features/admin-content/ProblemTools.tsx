import { useEffect, useState, type ReactNode } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { query } from '@/lib/format';
import { useJudgeFile } from './package';
import { ADMIN_CSS, THEME_CSS, fetchAllProblems, type AdminProblem } from './model';

export const TOOLS_CSS = [...ADMIN_CSS, '/frontend/css/pages/admin-content-problem-tools.css', ...THEME_CSS];

const LINKS: [string, string][] = [
  ['/admin/problems', 'Tất cả bài tập'],
  ['/admin/problems/create', 'Biên soạn bài tập'],
  ['/frontend/html/admin/problems/import.html', 'Import Gói Đề (ZIP)'],
  ['/frontend/html/admin/problems/export.html', 'Export Gói Đề (ZIP)'],
  ['/frontend/html/admin/problems/checker.html', 'Custom Checker (Testlib)'],
  ['/frontend/html/admin/problems/validator.html', 'Testcase Validator'],
  ['/frontend/html/admin/problems/testcases.html', 'Quản lý Bộ Test'],
];

/** Frame of the problem tool pages: sidebar, title and the tool sub-navigation. */
export function ProblemTools({ title, subtitle, active, children }: { title: string; subtitle: string; active: string; children: ReactNode }) {
  return (
    <AdminLayout active="/admin/problems">
      <div className="admin-topbar">
        <div>
          <h1>{title}</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>{subtitle}</p>
        </div>
        <a href="/admin/problems" className="btn btn-secondary">&larr; Về danh sách bài</a>
      </div>
      <nav className="prob-subnav" aria-label="Công cụ bài tập">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} className={`prob-sublink${href.endsWith(`/${active}.html`) ? ' active' : ''}`} aria-current={href.endsWith(`/${active}.html`) ? 'page' : undefined}>{label}</a>
        ))}
      </nav>
      {children}
    </AdminLayout>
  );
}

/** Problem chosen with ?code=, kept in the address so the page can be bookmarked. */
export function useProblemChoice() {
  const [code, setCode] = useState(() => query('code'));
  const [problems, setProblems] = useState<AdminProblem[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetchAllProblems(controller.signal).then(setProblems).catch(failure => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, []);
  const choose = (next: string) => {
    setCode(next);
    const url = new URL(location.href);
    if (next) url.searchParams.set('code', next); else url.searchParams.delete('code');
    history.replaceState(null, '', url);
  };
  return { code, choose, problems, error };
}

export function ProblemSelect({ choice }: { choice: ReturnType<typeof useProblemChoice> }) {
  return (
    <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
      <label htmlFor="toolProblem" style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>Bài tập:</label>
      <select id="toolProblem" value={choice.code} onChange={event => choice.choose(event.target.value)} disabled={!choice.problems}
        style={{ background: 'var(--color-bg-secondary)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 6, padding: '0.5rem 1rem', minWidth: 260, maxWidth: '100%' }}>
        <option value="">{choice.problems ? '-- Chọn bài tập --' : 'Đang tải danh sách bài tập...'}</option>
        {choice.problems?.map(problem => <option key={problem.code} value={problem.code}>{`[${problem.code}] ${problem.name}`}</option>)}
      </select>
      {choice.code && <a href={`/admin/problems/create?code=${encodeURIComponent(choice.code)}`} className="btn btn-secondary">Mở trong Studio</a>}
      {choice.error && <span role="alert" style={{ color: 'var(--color-danger)' }}>{`⚠ Lỗi tải: ${choice.error}`}</span>}
    </div>
  );
}

/** Checker or validator file of the chosen problem, loaded and saved through the package API. */
export function JudgeFileCard({ kind, heading, description }: { kind: 'checker' | 'validator'; heading: ReactNode; description: string }) {
  const choice = useProblemChoice();
  const file = useJudgeFile(choice.code, kind, Boolean(choice.code));
  const filename = file.file && file.file.filename !== 'standard' ? file.file.filename : `${kind}.cpp`;
  return (
    <div className="card" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ color: 'var(--color-primary)' }}>{heading}</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{description}</p>
        </div>
        <button type="button" className="btn btn-primary" disabled={!file.file || file.saving} onClick={() => file.save(filename)}>
          {file.saving ? 'Đang lưu...' : `Lưu ${filename}`}
        </button>
      </div>
      <ProblemSelect choice={choice} />
      {kind === 'checker' && file.file && file.file.type !== 'custom' && (
        <p role="status" style={{ color: 'var(--color-warning)' }}>{`Bài này đang chấm bằng checker "${file.file.type}". Lưu mã dưới đây sẽ chuyển bài sang checker tùy biến.`}</p>
      )}
      {!choice.code ? <p style={{ color: 'var(--color-text-muted)' }}>Chọn một bài tập để xem và sửa tệp của gói đề.</p>
        : file.error ? <p role="alert" style={{ color: 'var(--color-danger)' }}>{`⚠ ${file.error}`}</p>
          : !file.file ? <p role="status" style={{ color: 'var(--color-text-muted)' }}>Đang tải...</p>
            : <textarea className="code-editor-area" aria-label={`Mã nguồn ${kind}`} value={file.text} onChange={event => file.setText(event.target.value)} spellCheck={false} translate="no" />}
    </div>
  );
}

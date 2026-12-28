import { useState, type ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { useApi } from '@/lib/api';
import { formatDate, formatTestMemory, formatTime, query } from '@/lib/format';
import { LANGUAGES } from '@/lib/languages';
import { isPending, VERDICT_OPTIONS, type SubmissionPage, type SubmissionRow } from './model';

export const LIST_CSS = [
  '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
  '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
  '/frontend/css/components/footer.css', '/frontend/css/submissions/status.css', '/frontend/css/submissions/list.css',
  '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
];

const PAGE_SIZE = 20;

const BADGES: Record<string, [string, string, string]> = {
  AC: ['verdict-ac', 'check-circle', 'Chấp nhận (AC)'],
  WA: ['verdict-wa', 'cross-circle', 'Kết quả sai (WA)'],
  TLE: ['verdict-tle', 'clock', 'Quá thời gian (TLE)'],
  MLE: ['verdict-mle', 'disk', 'Quá bộ nhớ (MLE)'],
  RTE: ['verdict-rte', 'exclamation', 'Lỗi thực thi (RTE)'],
  CE: ['verdict-ce', 'file-code', 'Lỗi biên dịch (CE)'],
};

export function StatusBadge({ row }: { row: SubmissionRow }) {
  if (isPending(row.verdict, row.status)) {
    const queued = row.verdict === 'QUEUED';
    return <span className={`status-badge ${queued ? 'verdict-queued' : 'verdict-judging'}`}><i className="fi fi-rr-spinner spin-icon" aria-hidden="true" /> {queued ? 'Đang chờ' : 'Đang chấm...'}</span>;
  }
  const [className, icon, label] = BADGES[row.verdict] || ['verdict-queued', 'info', row.verdict];
  return <span className={`status-badge ${className}`}><i className={`fi fi-rr-${icon}`} aria-hidden="true" /> {label}</span>;
}

function Score({ value }: { value: number }) {
  const color = value >= 100 ? 'var(--color-success)' : value >= 70 ? 'var(--color-info)' : value >= 40 ? 'var(--color-warning)' : 'var(--color-danger)';
  return <span style={{ fontWeight: 700, color }}>{(Number(value) || 0).toFixed(1)}</span>;
}

function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  if (totalPages <= 1) return null;
  const pages = [];
  for (let number = Math.max(1, page - 2); number <= Math.min(totalPages, page + 2); number++) pages.push(number);
  return (
    <>
      <button type="button" className="page-btn" disabled={page <= 1} onClick={() => onChange(page - 1)}><i className="fi fi-rr-angle-left" aria-hidden="true" /> Trước</button>
      <div className="pagination-pages">
        {pages.map(number => (
          <button key={number} type="button" className={`page-btn${number === page ? ' active' : ''}`} aria-current={number === page ? 'page' : undefined} onClick={() => onChange(number)}>{number}</button>
        ))}
      </div>
      <button type="button" className="page-btn" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Sau <i className="fi fi-rr-angle-right" aria-hidden="true" /></button>
    </>
  );
}

interface Filters { problem: string; user: string; language: string; verdict: string }

/**
 * Paged submission table of /api/v1/submissions/. `user` or `contest` narrow it through the
 * exact-match path endpoints; the filter fields use the API's contains/exact query parameters.
 */
export function SubmissionList({ title, icon, user, contest, userFilter = true, problemPlaceholder = 'Mã bài (vd: SUMA)' }: {
  title: string; icon: string; user?: string; contest?: string; userFilter?: boolean; problemPlaceholder?: string;
}) {
  const [draft, setDraft] = useState<Filters>(() => ({
    problem: query('problem'), user: userFilter ? query('user') : '', language: query('language'), verdict: query('verdict'),
  }));
  const [filters, setFilters] = useState(draft);
  const [page, setPage] = useState(() => parseInt(query('page'), 10) || 1);

  const base = user ? `/api/v1/submissions/users/${encodeURIComponent(user)}/`
    : contest ? `/api/v1/submissions/contests/${encodeURIComponent(contest)}/` : '/api/v1/submissions/';
  const params = new URLSearchParams({ page: String(page), page_size: String(PAGE_SIZE) });
  if (filters.problem.trim()) params.set('problem', filters.problem.trim().toUpperCase());
  if (filters.user.trim()) params.set('user', filters.user.trim());
  if (filters.language) params.set('language', filters.language);
  if (filters.verdict) params.set('verdict', filters.verdict);
  const { data, error, loading } = useApi<SubmissionPage>(`${base}?${params}`, ['submissions']);

  const apply = (next: Filters) => {
    setDraft(next);
    setFilters(next);
    setPage(1);
  };
  const goTo = (target: number) => {
    setPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const field = (key: keyof Filters) => ({
    id: `filter${key[0].toUpperCase()}${key.slice(1)}`, className: 'filter-input', value: draft[key],
    onChange: (event: { target: { value: string } }) => setDraft({ ...draft, [key]: event.target.value }),
  });

  const rows = data?.items;
  let message: ReactNode = null;
  if (error) message = <span style={{ color: 'var(--color-danger)' }}>{`Không thể tải dữ liệu bài nộp: ${error.message}`}</span>;
  else if (!rows) message = <><i className="fi fi-rr-spinner spin-icon" aria-hidden="true" style={{ fontSize: '1.5rem', display: 'block', marginBottom: 8 }} /> Đang tải danh sách bài nộp...</>;
  else if (!rows.length) message = <><i className="fi fi-rr-inbox" aria-hidden="true" style={{ fontSize: '2rem', display: 'block', marginBottom: 8 }} /> Không tìm thấy bài nộp nào</>;

  return (
    <>
      <Navbar />
      <main className="list-container">
        <div className="list-header">
          <h1 className="list-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Icon name={icon} /> {title}</h1>
          <span className="tool-btn" role="status" style={{ cursor: 'default', fontWeight: 700 }}>
            {data ? `${data.total} bài nộp` : error ? '—' : 'Đang tải...'}
          </span>
        </div>

        <form className="filter-card" onSubmit={event => { event.preventDefault(); apply(draft); }}>
          <div className="filter-group">
            <label htmlFor="filterProblem" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Icon name="document" /> Bài tập</label>
            <input type="text" placeholder={problemPlaceholder} {...field('problem')} />
          </div>
          {userFilter && (
            <div className="filter-group">
              <label htmlFor="filterUser" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Icon name="user" /> Người nộp</label>
              <input type="text" placeholder="Tên tài khoản" translate="no" {...field('user')} />
            </div>
          )}
          <div className="filter-group">
            <label htmlFor="filterLanguage" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Icon name="terminal" /> Ngôn ngữ</label>
            <select {...field('language')}>
              <option value="">Tất cả ngôn ngữ</option>
              {Object.entries(LANGUAGES).map(([key, language]) => <option key={key} value={key}>{language.short}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="filterVerdict" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Icon name="shield" /> Kết quả</label>
            <select {...field('verdict')}>
              <option value="">Tất cả kết quả</option>
              {VERDICT_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn-filter" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><Icon name="filter" /> Lọc</button>
            <button type="button" className="btn-reset" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              onClick={() => apply({ problem: '', user: '', language: '', verdict: '' })}><Icon name="refresh" /> Đặt lại</button>
          </div>
        </form>

        <div className="submissions-card">
          <div className="table-responsive">
            <table className="submissions-table" aria-busy={loading}>
              <thead>
                <tr>
                  <th style={{ width: 80 }}># ID</th><th style={{ width: 140 }}>Người nộp</th><th style={{ width: 130 }}>Bài tập</th>
                  <th style={{ width: 180 }}>Trạng thái</th><th style={{ width: 90 }}>Điểm</th><th style={{ width: 150 }}>Ngôn ngữ</th>
                  <th style={{ width: 110 }}>Thời gian</th><th style={{ width: 110 }}>Bộ nhớ</th><th style={{ width: 160 }}>Thời điểm nộp</th>
                </tr>
              </thead>
              <tbody>
                {message ? <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>{message}</td></tr>
                  : rows!.map(row => (
                    <tr key={row.id}>
                      <td><a href={`/submissions/${row.id}`} className="sub-link">#{row.id}</a></td>
                      <td><a href={`/profile/${encodeURIComponent(row.user)}`} className="sub-link" translate="no">{row.user}</a></td>
                      <td><a href={`/problems/${encodeURIComponent(row.problem)}`} className="sub-link" title={row.problem_name} translate="no">{row.problem}</a></td>
                      <td><StatusBadge row={row} /></td>
                      <td><Score value={row.score} /></td>
                      <td>{row.language}</td>
                      <td>{formatTime(row.execution_time / 1000)}</td>
                      <td>{formatTestMemory(row.memory_used)}</td>
                      <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{formatDate(row.date)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <nav className="pagination-container" aria-label="Phân trang">
            {data && <Pagination page={data.page} totalPages={data.total_pages} onChange={goTo} />}
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}

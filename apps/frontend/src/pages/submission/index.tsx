import { useEffect, useRef, useState } from 'react';
import { Footer } from '@/components/Footer';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import type { ApiList, Submission } from '@/features/problem/model';
import { useApi } from '@/lib/api';
import { formatDate, formatMemory, formatPoints, formatTime } from '@/lib/format';
import { LANGUAGES } from '@/lib/languages';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Bài Nộp | CodeProOJ',
  aliases: ['submission/all'],
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/submissions/mine.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

type Row = Submission & { status?: string };

const LABELS: Record<string, [string, string]> = {
  AC: ['check', 'AC'], WA: ['cross', 'WA'], TLE: ['clock', 'TLE'], MLE: ['database', 'MLE'], RTE: ['zap', 'RE'],
  CE: ['settings', 'CE'], SE: ['shield', 'SE'], IE: ['shield', 'SE'], G: ['clock', 'Đang chấm'], P: ['clock', 'Đang chấm'], QU: ['inbox', 'Chờ'],
};
const CLASSES: Record<string, string> = { RTE: 'verdict-RE', IE: 'verdict-SE', P: 'verdict-G' };

const shortDate = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  return `${date.toLocaleDateString('vi', { day: '2-digit', month: '2-digit' })} ${date.toLocaleTimeString('vi', { hour: '2-digit', minute: '2-digit' })}`;
};

/** Server-side number of submissions matching `filter` with `result` (all results when empty). */
function useTotal(filter: URLSearchParams, result: string) {
  const params = new URLSearchParams(filter);
  if (result) params.set('result', result);
  params.set('page_size', '1');
  const { data, reload } = useApi<ApiList<Row>>(`/api/v2/submissions?${params}`, ['submissions']);
  return { count: data?.data.total_objects, reload };
}

export default function AllSubmissions() {
  const [user, setUser] = useState('');
  const [problem, setProblem] = useState('');
  const [applied, setApplied] = useState({ user: '', problem: '' });
  const [verdict, setVerdict] = useState('');
  const [language, setLanguage] = useState('');
  const [auto, setAuto] = useState(true);

  const filter = new URLSearchParams();
  if (applied.user) filter.set('user', applied.user);
  if (applied.problem) filter.set('problem', applied.problem);
  if (language) filter.set('language', language);
  const listParams = new URLSearchParams(filter);
  if (verdict) listParams.set('result', verdict);
  const list = useApi<ApiList<Row>>(`/api/v2/submissions?${listParams}`, ['submissions']);

  const counts = ['', 'AC', 'WA', 'TLE', 'MLE', 'RTE'].map(result => useTotal(filter, result)); // fixed length: hook order is stable
  const [total, ac, wa] = counts.map(item => item.count);
  const other = counts.slice(3).every(item => item.count != null) ? counts.slice(3).reduce((sum, item) => sum + item.count!, 0) : undefined;
  const refreshAll = useRef(() => {});
  refreshAll.current = () => [list, ...counts].forEach(item => void item.reload());

  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => refreshAll.current(), 5000);
    return () => clearInterval(timer);
  }, [auto]);

  const onEnter = (event: { key: string }) => { if (event.key === 'Enter') setApplied({ user: user.trim(), problem: problem.trim() }); };
  const rows = list.data?.data.objects;

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '3rem', minHeight: '85vh' }}>
        <div className="page-header">
          <h1><Icon name="document" /> Tất cả bài nộp</h1>
        </div>

        <div className="stats-row">
          <div className="stat-card"><div className="stat-num">{total ?? '—'}</div><div className="stat-label">Tổng bài nộp</div></div>
          <div className="stat-card"><div className="stat-num" style={{ color: 'var(--color-success)' }}>{ac ?? '—'}</div><div className="stat-label">Accepted (AC)</div></div>
          <div className="stat-card"><div className="stat-num" style={{ color: 'var(--color-danger)' }}>{wa ?? '—'}</div><div className="stat-label">Wrong Answer</div></div>
          <div className="stat-card"><div className="stat-num" style={{ color: 'var(--color-warning)' }}>{other ?? '—'}</div><div className="stat-label">TLE / MLE / RE</div></div>
        </div>

        <div className="filter-bar">
          <input type="text" aria-label="Lọc theo người dùng (Enter để lọc)" placeholder="Người dùng..." style={{ width: 170 }} value={user} onChange={event => setUser(event.target.value)} onKeyDown={onEnter} />
          <input type="text" aria-label="Lọc theo bài toán (Enter để lọc)" placeholder="Bài toán..." style={{ width: 170 }} value={problem} onChange={event => setProblem(event.target.value)} onKeyDown={onEnter} />
          <select aria-label="Lọc theo phán quyết" value={verdict} onChange={event => setVerdict(event.target.value)}>
            <option value="">Tất cả phán quyết</option>
            <option value="AC">Accepted</option>
            <option value="WA">Wrong Answer</option>
            <option value="TLE">⏱ Time Limit</option>
            <option value="MLE">Memory Limit</option>
            <option value="RTE">Runtime Error</option>
            <option value="CE">Compile Error</option>
          </select>
          <select aria-label="Lọc theo ngôn ngữ" value={language} onChange={event => setLanguage(event.target.value)}>
            <option value="">Tất cả ngôn ngữ</option>
            {Object.entries(LANGUAGES).map(([key, item]) => <option key={key} value={key}>{item.short}</option>)}
          </select>
          <button type="button" className="refresh-btn" onClick={() => { setApplied({ user: user.trim(), problem: problem.trim() }); refreshAll.current(); }} disabled={list.loading}>
            <svg className={list.loading ? 'spinning' : ''} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M1 4v6h6M23 20v-6h-6" /><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" /></svg>
            Làm mới
          </button>
          <label className="auto-toggle">
            <input type="checkbox" checked={auto} onChange={event => setAuto(event.target.checked)} />
            <span className={`pulse-dot${auto ? ' live' : ''}`} />
            Tự động cập nhật (5s)
          </label>
        </div>

        <div className="card sub-table-wrap" style={{ padding: 0 }}>
          <table className="sub-table">
            <thead>
              <tr><th>#</th><th>Người dùng</th><th>Bài toán</th><th>Phán quyết</th><th>Điểm</th><th>Thời gian</th><th>Bộ nhớ</th><th>Ngôn ngữ</th><th>Nộp lúc</th></tr>
            </thead>
            <tbody>
              {list.error ? <tr><td colSpan={9} className="empty-state" style={{ color: 'var(--color-danger)' }}>{`⚠ Lỗi kết nối API: ${list.error.message}`}</td></tr>
                : !rows ? <tr><td colSpan={9} className="empty-state">Đang tải...</td></tr>
                  : !rows.length ? <tr><td colSpan={9}><div className="empty-state"><Icon name="search" size={48} /><div>Không có bài nộp nào phù hợp</div></div></td></tr>
                    : rows.map(row => {
                      const code = row.result || row.status || 'QU';
                      const [icon, label] = LABELS[code] || ['', code];
                      const judging = ['G', 'P', 'QU'].includes(code);
                      return (
                        <tr key={row.id}>
                          <td><a href={`/submissions/${row.id}`} className="sub-link">#{row.id}</a></td>
                          <td><a href={`/profile/${encodeURIComponent(row.user)}`} className="prob-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }} translate="no"><Icon name="user" size={12} /> {row.user}</a></td>
                          <td><a href={`/frontend/html/problem/problem.html?code=${encodeURIComponent(row.problem)}`} className="prob-link" translate="no">{row.problem}</a></td>
                          <td>
                            <span className={`verdict-badge ${CLASSES[code] || (LABELS[code] ? `verdict-${code}` : 'verdict-WA')}`}>
                              {judging && <span className="pulse-dot live" style={{ width: 6, height: 6 }} />}
                              {icon && <Icon name={icon} size={13} />} {label}
                            </span>
                          </td>
                          <td className="pts-col">{formatPoints(row.points)}</td>
                          <td className="time-col">{formatTime(row.time)}</td>
                          <td className="mem-col">{formatMemory(row.memory)}</td>
                          <td><span className="lang-badge">{LANGUAGES[row.language]?.short || row.language || '—'}</span></td>
                          <td style={{ fontSize: '.8rem', color: 'var(--color-text-muted)' }}>{shortDate(row.date)}</td>
                        </tr>
                      );
                    })}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </>
  );
}

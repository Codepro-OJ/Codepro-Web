import { useMemo, useState, type ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { memoryMb, pointsOf, type ApiList, type Problem, type Submission } from '@/features/problem/model';
import { useApi } from '@/lib/api';
import { getUsername } from '@/lib/auth';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Kho Bài Tập Thuật Toán | CodeProOJ',
  aliases: ['problems/index'],
  css: [
    '/frontend/css/global/theme.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/global/icons.css',
    '/frontend/css/components/navbar.css', '/frontend/css/components/card.css', '/frontend/css/components/table.css',
    '/frontend/css/responsive/mobile.css', '/frontend/css/problems/list.css', '/frontend/css/global/site-refresh.css',
  ],
};

const TAGS = ['Cơ bản', 'Toán học', 'Quy hoạch động', 'Đồ thị', 'Cấu trúc dữ liệu'];

function Stat({ value, label, color }: { value: ReactNode; label: string; color: string }) {
  return <div className="stat-box"><div className="stat-num" style={{ color }}>{value}</div><div className="stat-lbl">{label}</div></div>;
}

function Difficulty({ points }: { points: number }) {
  if (points > 100) return <span className="diff-badge diff-hard">Khó</span>;
  if (points > 50) return <span className="diff-badge diff-medium">Vừa</span>;
  return <span className="diff-badge diff-easy">Dễ</span>;
}

function Row({ problem, solved, attempted }: { problem: Problem; solved: boolean; attempted: boolean }) {
  const href = `/frontend/html/problem/problem.html?code=${encodeURIComponent(problem.code)}`;
  const rate = problem.ac_rate;
  return (
    <tr>
      <td style={{ textAlign: 'center' }}>
        {solved ? <span className="status-dot st-ac" title="Đã giải" style={{ color: 'var(--color-success)' }}><Icon name="check" /></span>
          : attempted ? <span className="status-dot st-wa" title="Chưa AC" style={{ color: 'var(--color-danger)' }}><Icon name="cross" /></span>
            : <span className="status-dot st-none" title="Chưa làm" style={{ color: 'var(--color-text-dim)' }}>—</span>}
      </td>
      <td><a href={href} className="code-badge" translate="no">{problem.code}</a></td>
      <td>
        <a href={href} className="title-link">{problem.name}</a>
        <div>{problem.types?.map(type => <span key={type.name} className="pill-tag">{type.name}</span>)}</div>
      </td>
      <td><Difficulty points={pointsOf(problem)} /></td>
      <td style={{ fontWeight: 700, color: 'var(--color-success)' }}>{pointsOf(problem)}</td>
      <td>
        {rate == null ? '—' : (
          <div className="rate-bar-wrap">
            <span style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>{`${rate}%`}</span>
            <div className="rate-track"><div className="rate-fill" style={{ width: `${rate}%` }} /></div>
          </div>
        )}
      </td>
      <td style={{ color: 'var(--color-text-muted)', fontSize: '.8rem', fontFamily: 'monospace' }}>{`${problem.time_limit || 1}s / ${memoryMb(problem)}MB`}</td>
      <td style={{ textAlign: 'center' }}><a href={href} className="btn-solve">{solved ? 'Xem lại' : 'Làm bài'}</a></td>
    </tr>
  );
}

export default function ProblemList() {
  const [username] = useState(getUsername);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('code-asc');
  const [tag, setTag] = useState(() => query('tag'));
  const list = useApi<ApiList<Problem>>('/api/v2/problems?page_size=1000', ['problems']);
  const mine = useApi<ApiList<Submission>>(username ? `/api/v2/submissions?page_size=100&user=${encodeURIComponent(username)}` : null, ['submissions']);

  const problems = list.data?.data.objects;
  const { solved, attempted } = useMemo(() => {
    const submissions = mine.data?.data.objects || [];
    return {
      solved: new Set(submissions.filter(item => item.result === 'AC').map(item => item.problem)),
      attempted: new Set(submissions.map(item => item.problem)),
    };
  }, [mine.data]);

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    const matches = (problems || []).filter(problem => {
      const points = pointsOf(problem);
      if (text && !problem.code.toLowerCase().includes(text) && !problem.name.toLowerCase().includes(text)) return false;
      if (difficulty === 'easy' && points > 50) return false;
      if (difficulty === 'medium' && (points <= 50 || points > 100)) return false;
      if (difficulty === 'hard' && points <= 100) return false;
      if (status === 'solved' && !solved.has(problem.code)) return false;
      if (status === 'attempted' && (!attempted.has(problem.code) || solved.has(problem.code))) return false;
      if (status === 'unsolved' && attempted.has(problem.code)) return false;
      return !tag || Boolean(problem.types?.some(type => type.name.toLowerCase() === tag.toLowerCase()));
    });
    return matches.sort((a, b) => {
      if (sort === 'pts-desc') return pointsOf(b) - pointsOf(a);
      if (sort === 'pts-asc') return pointsOf(a) - pointsOf(b);
      if (sort === 'rate-desc') return (b.ac_rate || 0) - (a.ac_rate || 0);
      return a.code.localeCompare(b.code, undefined, { numeric: true });
    });
  }, [problems, solved, attempted, search, difficulty, status, sort, tag]);

  const rated = (problems || []).filter(problem => problem.ac_rate != null);
  const average = rated.length ? `${Math.round(rated.reduce((sum, problem) => sum + problem.ac_rate!, 0) / rated.length)}%` : '—';
  const earned = (problems || []).filter(problem => solved.has(problem.code)).reduce((sum, problem) => sum + pointsOf(problem), 0);
  const message = list.error ? `⚠ ${list.error.message}` : !problems ? 'Đang tải dữ liệu bài tập từ máy chủ...'
    : !visible.length ? 'Không tìm thấy bài tập nào phù hợp với bộ lọc.' : '';

  return (
    <>
      <Navbar />
      <main className="container problems-list-container" style={{ paddingTop: '1.25rem', paddingBottom: '3.5rem' }}>
        <div className="page-hdr">
          <div>
            <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Icon name="code" /> Bài tập</h1>
            <p>Tìm theo mã, tên, chủ đề hoặc độ khó.</p>
          </div>
        </div>
        <div className="stats-grid">
          <Stat value={problems?.length ?? '—'} label="Tổng số bài tập" color="var(--color-primary)" />
          <Stat value={problems ? solved.size : '—'} label="Bài bạn đã giải (AC)" color="var(--color-success)" />
          <Stat value={average} label="Tỷ lệ AC trung bình" color="var(--color-warning)" />
          <Stat value={problems ? Math.round(earned) : '—'} label="Tổng điểm tích lũy" color="var(--color-accent)" />
        </div>
        <div className="filter-card">
          <div className="filter-row">
            <input type="text" className="search-input" aria-label="Tìm bài tập theo mã hoặc tên" placeholder="Tìm kiếm theo mã bài (SUMA, MAXSUM...), tên bài..." value={search} onChange={event => setSearch(event.target.value)} />
            <select className="filter-select" aria-label="Lọc theo độ khó" value={difficulty} onChange={event => setDifficulty(event.target.value)}>
              <option value="">Tất cả độ khó</option>
              <option value="easy">Dễ (≤ 50 điểm)</option>
              <option value="medium">Trung bình (51 - 100 điểm)</option>
              <option value="hard">{'Khó (> 100 điểm)'}</option>
            </select>
            <select className="filter-select" aria-label="Lọc theo trạng thái giải bài" value={status} onChange={event => setStatus(event.target.value)}>
              <option value="">Tất cả trạng thái</option>
              <option value="solved">Đã giải (AC)</option>
              <option value="attempted">Đã thử nhưng chưa AC</option>
              <option value="unsolved">⚪ Chưa thử</option>
            </select>
            <select className="filter-select" aria-label="Sắp xếp bài tập" value={sort} onChange={event => setSort(event.target.value)}>
              <option value="code-asc">Mã bài (A-Z)</option>
              <option value="pts-desc">Điểm giảm dần</option>
              <option value="pts-asc">Điểm tăng dần</option>
              <option value="rate-desc">Tỷ lệ giải cao nhất</option>
            </select>
          </div>
          <div className="tag-container">
            <span className="tag-label">Chủ đề:</span>
            {['', ...TAGS].map(name => (
              <button key={name} type="button" className={`tag-btn${tag === name ? ' active' : ''}`} aria-pressed={tag === name} onClick={() => setTag(name)}>{name || 'Tất cả'}</button>
            ))}
          </div>
        </div>
        <div className="table-card">
          <div style={{ overflowX: 'auto' }}>
            <table className="prob-tbl">
              <thead>
                <tr>
                  <th style={{ width: 50, textAlign: 'center' }}>TT</th><th style={{ width: 110 }}>Mã bài</th><th>Tên bài toán &amp; Phân loại</th>
                  <th style={{ width: 100 }}>Độ khó</th><th style={{ width: 80 }}>Điểm</th><th style={{ width: 130 }}>Tỷ lệ AC</th>
                  <th style={{ width: 130 }}>Giới hạn</th><th style={{ width: 90, textAlign: 'center' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {message ? <tr><td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: list.error ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>{message}</td></tr>
                  : visible.map(problem => <Row key={problem.code} problem={problem} solved={solved.has(problem.code)} attempted={attempted.has(problem.code)} />)}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

import type { CSSProperties, ReactNode } from 'react';
import { Navbar } from '@/components/Navbar';
import { useHomeSummary, type HomeSummary } from '@/features/home/summary';
import { formatTime } from '@/lib/format';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = {
  title: 'CodeProOJ',
  css: [
    '/frontend/css/global/theme.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/global/icons.css',
    '/frontend/css/components/navbar.css', '/frontend/css/components/card.css', '/frontend/css/components/table.css',
    '/frontend/css/responsive/mobile.css', '/frontend/css/pages/home-index.css', '/frontend/css/global/site-refresh.css',
  ],
};

const muted: CSSProperties = { color: 'var(--color-text-muted)' };
const mono: CSSProperties = { fontFamily: 'monospace' };
const problemHref = (code: string) => `/problems/${encodeURIComponent(code)}`;

const WIKI = [
  { title: 'Quy hoạch động', text: 'balo, LIS, bitmask' },
  { title: 'Cây phân đoạn', text: 'truy vấn đoạn, cập nhật lười' },
  { title: 'Đường đi ngắn nhất', text: 'Dijkstra, Bellman-Ford' },
  { title: 'Thư viện chuẩn C++', text: 'vector, set, map, priority_queue' },
];

const FOOTER_LINKS = [
  ['/problems', 'Bài tập'], ['/contests', 'Cuộc thi'], ['/ranking', 'Xếp hạng'],
  ['/submissions', 'Bài nộp'], ['/wiki', 'CodePro Wiki'],
];

function Card({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="home-card">
      <div className="home-card-header"><h2 className="home-card-title">{title}</h2>{aside}</div>
      {children}
    </div>
  );
}

const More = ({ href, label }: { href: string; label: string }) => <a href={href} className="more-link">{label}</a>;

function Contest({ contest }: { contest: NonNullable<HomeSummary['featured_contest']> }) {
  const href = `/contests/${encodeURIComponent(contest.key)}`;
  return (
    <>
      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem' }}>
        <a href={href} translate="no" style={{ color: 'var(--color-text)', textDecoration: 'none', fontWeight: 800 }}>{contest.name}</a>
      </h3>
      <div style={{ fontSize: '0.85rem', ...muted, marginBottom: '0.75rem' }}>
        Thể thức: <strong>{contest.format}</strong> • Số bài: <strong>{contest.problem_count}</strong> bài
      </div>
      <a href={href} className="btn btn-primary" style={{ width: '100%', textAlign: 'center', display: 'block', textDecoration: 'none' }}>
        Vào kỳ thi
      </a>
    </>
  );
}

const STATUS_BADGE: Record<string, { className: string }> = {
  RUNNING: { className: 'badge badge-ac' },
  UPCOMING: { className: 'badge badge-pending' },
  ENDED: { className: 'badge' },
};

export default function Home() {
  const summary = useHomeSummary();
  const data = summary.data;
  const failed = summary.error && `⚠ ${summary.error.message}`;
  /** Error, loading or empty text; null once there are rows to show. */
  const note = (rows: unknown[] | undefined, empty: string, wait: string) => failed || (!rows ? wait : rows.length ? null : empty);
  const contest = data?.featured_contest;
  const badge = contest && STATUS_BADGE[contest.status];
  const problemsNote = note(data?.featured_problems, 'Chưa có bài tập.', 'Đang tải bài tập...');
  const usersNote = note(data?.top_users, 'Chưa có dữ liệu.', 'Đang tải xếp hạng...');
  const subsNote = note(data?.recent_submissions, 'Chưa có bài nộp nào.', 'Đang tải bài nộp...');

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingBottom: '3rem' }}>
        <div className="home-intro">
          <h1>CodeProOJ</h1>
          <p>
            Luyện đề HSG tỉnh, HSG quốc gia, Olympic Tin học và ICPC. Nộp C++, Python và nhiều ngôn ngữ khác, có kết quả từng testcase.
            {data && ` Hiện có ${data.stats.problems} bài tập, ${data.stats.contests} kỳ thi, ${data.stats.submissions} bài nộp và ${data.stats.users} thành viên.`}
          </p>
        </div>
        <div className="home-layout">
          <div>
            <Card title="Bài tập" aside={<More href="/problems" label="Tất cả" />}>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: 80 }}>Mã bài</th><th>Tên bài toán</th><th style={{ width: 100, textAlign: 'center' }}>Độ khó</th>
                      <th style={{ width: 80, textAlign: 'center' }}>Điểm</th><th style={{ width: 100, textAlign: 'center' }}>Tỉ lệ AC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {problemsNote ? (
                      <tr><td colSpan={5} style={{ textAlign: 'center', ...muted, padding: '2rem' }}>{problemsNote}</td></tr>
                    ) : data?.featured_problems.map(problem => (
                      <tr key={problem.code}>
                        <td><a href={problemHref(problem.code)} translate="no" style={{ ...mono, fontWeight: 700, color: 'var(--color-info)', textDecoration: 'none' }}>{problem.code}</a></td>
                        <td><a href={problemHref(problem.code)} style={{ color: 'var(--color-text)', fontWeight: 600, textDecoration: 'none' }}>{problem.name}</a></td>
                        <td style={{ textAlign: 'center' }}>
                          {problem.difficulty}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--color-success)' }}>{problem.points}</td>
                        <td style={{ textAlign: 'center', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                          {`${problem.ac_rate}% `}<span style={{ fontSize: '0.75rem', ...muted }}>{`(${problem.ac_count})`}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card title="Bài giảng" aside={<More href="/wiki" label="Tất cả" />}>
              <div className="home-card-body">
                <ul className="home-links">
                  {WIKI.map(item => <li key={item.title}><a href="/wiki">{item.title}</a> <span>({item.text})</span></li>)}
                </ul>
              </div>
            </Card>
          </div>

          <div>
            <Card title="Kỳ thi" aside={badge && <span className={badge.className}>{contest.status_display || contest.status}</span>}>
              <div className="home-card-body">
                {contest ? <Contest contest={contest} /> : <span style={muted}>{data ? 'Chưa có kỳ thi nào.' : failed || 'Đang tải kỳ thi...'}</span>}
              </div>
            </Card>

            <Card title="Xếp hạng" aside={<More href="/ranking" label="Tất cả" />}>
              <table className="data-table">
                <thead><tr><th style={{ width: 35 }}>#</th><th>Thành viên</th><th style={{ width: 70, textAlign: 'right' }}>Rating</th></tr></thead>
                <tbody>
                  {usersNote ? (
                    <tr><td colSpan={3} style={{ textAlign: 'center', ...muted, padding: '1.5rem' }}>{usersNote}</td></tr>
                  ) : data?.top_users.map((user, index) => {
                    const color = getTier(user.rating).color;
                    return (
                      <tr key={user.username}>
                        <td style={{ fontWeight: 800, ...muted }}>{`#${index + 1}`}</td>
                        <td>
                          <a href={`/profile/${encodeURIComponent(user.username)}`} translate="no" style={{ color, fontWeight: 700, textDecoration: 'none' }}>{user.username}</a>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>{user.rank}</div>
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 800, color, ...mono }}>{user.rating}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>

            <Card title="Bài nộp mới" aside={<More href="/submissions" label="Tất cả" />}>
              <div style={{ display: 'flex', flexDirection: 'column', fontSize: '0.9rem', padding: '0.25rem 0.8rem' }}>
                {subsNote ? <div style={{ ...muted, padding: '0.5rem 0' }}>{subsNote}</div>
                  : data?.recent_submissions.map(item => {
                    const ac = item.result === 'AC';
                    return (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.4rem 0', borderBottom: '1px solid var(--color-border-subtle, rgba(255,255,255,0.05))' }}>
                        <div>
                          <a href={problemHref(item.problem_code)} translate="no" style={{ color: 'var(--color-info)', fontWeight: 700, textDecoration: 'none', ...mono }}>{item.problem_code}</a>
                          <span style={{ ...muted, fontSize: '0.78rem', marginLeft: '0.25rem' }}>bởi</span>{' '}
                          <a href={`/profile/${encodeURIComponent(item.user)}`} translate="no" style={{ color: 'var(--color-text-secondary)', fontWeight: 600, textDecoration: 'none', fontSize: '0.82rem' }}>{item.user}</a>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span translate="no" style={{ color: ac ? 'var(--color-success)' : 'var(--color-danger)', fontWeight: 700 }}>{item.result}</span>
                          <span style={{ color: 'var(--color-text-dim)', fontSize: '0.75rem' }}>{item.time_ms != null ? formatTime(item.time_ms) : ''}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </Card>
          </div>
        </div>
      </main>

      <footer style={{ background: 'var(--color-surface, var(--color-bg-secondary))', borderTop: '1px solid var(--home-border)', padding: '1.25rem 0', marginTop: 'auto' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', ...muted, fontSize: '0.88rem' }}>
          <div>
            © 2026 CodeProOJ
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <a href="/" style={{ color: 'var(--color-primary)' }}>Trang chủ</a>
            {FOOTER_LINKS.map(([href, label]) => <a key={href} href={href} style={{ color: 'var(--color-text-secondary)' }}>{label}</a>)}
          </div>
        </div>
      </footer>
    </>
  );
}

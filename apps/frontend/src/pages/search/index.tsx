import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { useApi } from '@/lib/api';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = {
  title: 'Tìm Kiếm Toàn Sàn | CodeProOJ Search',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/pages/search-index.css', '/frontend/css/global/theme.css',
    '/frontend/css/global/site-refresh.css',
  ],
};

interface Results {
  problems: { code: string; name: string; points: number | null }[];
  contests: { key: string; name: string; format: string | null }[];
  users: { username: string; display_name: string; rating: number | null }[];
  blogs: { slug: string; title: string; author: string; publish_on: string }[];
}

const badge = (background: string, color: string) => ({ background, color, padding: '0.25rem 0.6rem', borderRadius: 4, fontSize: '0.8rem', fontWeight: 700 });
const strong = { color: 'var(--color-text)', fontWeight: 600 };

function Section({ icon, title, count, children }: { icon: string; title: string; count: number; children: ReactNode }) {
  if (!count) return null;
  return <><h2 className="section-title"><Icon name={icon} /> {`${title} (${count})`}</h2>{children}</>;
}

/** ?q= starts a search; typing searches after 300 ms. */
export default function Search() {
  const [text, setText] = useState(() => query('q'));
  const [term, setTerm] = useState(text.trim());
  useEffect(() => {
    const timer = setTimeout(() => setTerm(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const { data, error, loading } = useApi<{ data: Results }>(term ? `/api/v2/search?q=${encodeURIComponent(term)}` : null);
  const results = data?.data;
  const total = results ? results.problems.length + results.contests.length + results.users.length + results.blogs.length : 0;

  let body: ReactNode;
  const center = (content: ReactNode, color = 'var(--color-text-muted)', padding = '3rem') => <div role="status" style={{ textAlign: 'center', padding, color }}>{content}</div>;
  if (!text.trim()) body = center('Hãy nhập từ khóa để bắt đầu tìm kiếm.', 'var(--color-text-dim)', '4rem');
  else if (error) body = center(`Lỗi: ${error.message}`, 'var(--color-danger)');
  else if (!results || loading) body = center('Đang tra cứu dữ liệu...');
  else if (!total) body = center(<>Không tìm thấy kết quả nào khớp với "<strong>{term}</strong>".</>, undefined, '4rem');
  else {
    body = (
      <>
        <div role="status" style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Tìm thấy {total} kết quả cho "<strong>{term}</strong>":</div>
        <Section icon="edit" title="Bài tập" count={results.problems.length}>
          {results.problems.map(problem => (
            <a key={problem.code} href={`/problem/${encodeURIComponent(problem.code)}`} className="result-item">
              <div><strong style={{ color: 'var(--color-primary)', fontSize: '1.05rem' }} translate="no">{problem.code}</strong> &mdash; <span style={strong}>{problem.name}</span></div>
              <span className="badge" style={badge('color-mix(in srgb, var(--color-primary) 15%, transparent)', 'var(--color-primary)')}>{`${problem.points || 100} điểm`}</span>
            </a>
          ))}
        </Section>
        <Section icon="trophy" title="Cuộc thi" count={results.contests.length}>
          {results.contests.map(contest => (
            <a key={contest.key} href={`/contests/${encodeURIComponent(contest.key)}`} className="result-item">
              <div><strong style={{ color: 'var(--color-warning)', fontSize: '1.05rem' }} translate="no">[{contest.key}]</strong> &mdash; <span style={strong}>{contest.name}</span></div>
              <span className="badge" style={badge('rgba(245,158,11,0.15)', 'var(--color-warning)')}>{contest.format || 'ACM/ICPC'}</span>
            </a>
          ))}
        </Section>
        <Section icon="users" title="Người dùng & Thí sinh" count={results.users.length}>
          {results.users.map(user => (
            <a key={user.username} href={`/profile/${encodeURIComponent(user.username)}`} className="result-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div aria-hidden="true" style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--color-primary)', color: 'var(--color-on-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div translate="no">
                  <strong style={{ color: 'var(--color-text)' }}>{user.display_name}</strong>
                  <span style={{ color: 'var(--color-text-dim)', fontSize: '0.85rem', marginLeft: 6 }}>@{user.username}</span>
                </div>
              </div>
              <span className="badge" style={badge('color-mix(in srgb, currentColor 10%, transparent)', getTier(user.rating).color)}>{`Rating: ${user.rating || 'Unrated'}`}</span>
            </a>
          ))}
        </Section>
        <Section icon="book" title="Bài viết Kỹ thuật" count={results.blogs.length}>
          {results.blogs.map(blog => (
            <a key={blog.slug} href={`/blog/${encodeURIComponent(blog.slug)}`} className="result-item">
              <div>
                <strong style={{ color: 'var(--color-text)' }}>{blog.title}</strong>
                <span style={{ color: 'var(--color-text-dim)', fontSize: '0.85rem', marginLeft: 6 }} translate="no">bởi @{blog.author}</span>
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{blog.publish_on}</span>
            </a>
          ))}
        </Section>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="search-hero">
        <div className="container">
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-text)', margin: '0 0 0.5rem 0' }}>Tìm kiếm</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', margin: 0 }}>Tra cứu bài tập thuật toán, kỳ thi, hồ sơ thí sinh và bài viết kỹ thuật.</p>
          <div className="search-box-wrap">
            <input type="search" className="search-big-input" aria-label="Từ khóa tìm kiếm" autoFocus value={text} onChange={event => setText(event.target.value)}
              placeholder="Nhập tên bài, mã bài (SUMA), username, hoặc tên kỳ thi..." />
          </div>
        </div>
      </div>
      <main className="container" style={{ paddingBottom: '4rem' }}>{body}</main>
    </>
  );
}

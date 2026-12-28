import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { getTier } from '@/lib/rating';

/** Stylesheets of the ranking pages, in the legacy cascade order. */
export const RANKING_CSS = [
  '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css', '/frontend/css/ranking/ranking.css',
  '/frontend/css/ranking/ranking-table.css', '/frontend/css/ranking/rating.css', '/frontend/css/ranking/footer.css',
  '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
];
/** Country, school, organization and history load navbar.css after theme.css. */
export const RANKING_CSS_LATE_NAV = [
  '/frontend/css/global/icons.css', '/frontend/css/ranking/ranking.css', '/frontend/css/ranking/ranking-table.css',
  '/frontend/css/ranking/rating.css', '/frontend/css/ranking/footer.css', '/frontend/css/global/theme.css',
  '/frontend/css/components/navbar.css', '/frontend/css/global/site-refresh.css',
];

const MAIN_TABS = [
  ['index', 'trophy', 'Tổng thể'], ['rating', 'bolt', 'Rating'], ['country', 'globe', 'Quốc gia'],
  ['school', 'graduation-cap', 'Trường học'], ['organization', 'building', 'Tổ chức'],
];
const HISTORY_TABS = [['index', 'trophy', 'Tổng thể'], ['rating', 'bolt', 'Rating'], ['rating-history', 'chart-line-up', 'Lịch sử Rating']];

/** Navbar, back link, title and tab strip shared by every ranking page. */
export function RankingLayout({ page, icon, title, subtitle, children }: {
  page: string; icon: string; title: ReactNode; subtitle: ReactNode; children: ReactNode;
}) {
  const tabs = page === 'rating-history' ? HISTORY_TABS : MAIN_TABS;
  return (
    <>
      <Navbar />
      <div className="ranking-container">
        <div className="ranking-nav-actions" style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <a href="/" className="ranking-back-link" title="Quay về Trang chủ CodeProOJ">
            <i className="fi fi-rr-arrow-left" aria-hidden="true" /><i className="fi fi-rr-home" aria-hidden="true" /><span>Quay về Trang chủ</span>
          </a>
          <nav className="ranking-breadcrumb" aria-label="Đường dẫn" style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <a href="/" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}><i className="fi fi-rr-home" aria-hidden="true" /> Trang chủ</a>
            <span>/</span>
            {page === 'index' ? <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Bảng xếp hạng</span>
              : <a href="/frontend/html/ranking/index.html" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>Bảng xếp hạng</a>}
          </nav>
        </div>
        <header className="ranking-header">
          <div className="ranking-title-group">
            <h1><i className={`fi fi-rr-${icon}`} aria-hidden="true" /> {title}</h1>
            <p>{subtitle}</p>
          </div>
          <nav className="ranking-tabs" aria-label="Loại bảng xếp hạng">
            {tabs.map(([key, tabIcon, label]) => (
              <a key={key} href={`/frontend/html/ranking/${key}.html`} className={`ranking-tab${key === page ? ' active' : ''}`} aria-current={key === page ? 'page' : undefined}>
                <i className={`fi fi-rr-${tabIcon}`} aria-hidden="true" /> {label}
              </a>
            ))}
          </nav>
        </header>
        {children}
      </div>
      <Footer />
    </>
  );
}

export const rankClass = (rank: number) => rank === 1 ? 'top-1' : rank === 2 ? 'top-2' : rank === 3 ? 'top-3' : 'standard';
export const RankBadge = ({ rank }: { rank: number }) => <span className={`rank-badge ${rankClass(rank)}`}>{rank}</span>;

/** One message row spanning the table, for loading, empty and error states. */
export function MessageRow({ span, error, children }: { span: number; error?: boolean; children: ReactNode }) {
  return <tr><td colSpan={span} role={error ? 'alert' : undefined} style={{ textAlign: 'center', color: error ? 'var(--color-danger)' : 'var(--color-text-muted)', padding: error ? 30 : 40 }}>{children}</td></tr>;
}

export function UserCell({ username, rating, school, verified }: { username: string; rating: number; school?: string; verified?: boolean }) {
  return (
    <a href={`/profile/${encodeURIComponent(username)}`} className="user-cell" style={{ textDecoration: 'none', color: 'inherit' }}>
      <div className="user-avatar" aria-hidden="true">{(username || '?').charAt(0).toUpperCase()}</div>
      <div>
        <span className={`user-handle ${getTier(rating).className}`} style={{ display: 'inline-flex', alignItems: 'center' }} translate="no">
          {username}
          {verified && (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" role="img" aria-label="Tài khoản đã xác minh" style={{ verticalAlign: 'middle', marginLeft: 4, display: 'inline-block' }}>
              <title>Tài khoản đã xác minh (Tích xanh)</title>
              <path d="M9 12L11 14L15 10M12 3L13.91 4.26L16.14 3.73L17.55 5.48L19.78 5.74L20.31 7.97L22.06 9.38L21.53 11.61L22.79 13.52L21.53 15.43L22.06 17.66L20.31 19.07L19.78 21.3L17.55 21.56L16.14 23.31L13.91 22.78L12 24.04L10.09 22.78L7.86 23.31L6.45 21.56L4.22 21.3L3.69 19.07L1.94 17.66L2.47 15.43L1.21 13.52L2.47 11.61L1.94 9.38L3.69 7.97L4.22 5.74L6.45 5.48L7.86 3.73L10.09 4.26L12 3Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M8.5 12.5L11 15L16 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        {school && <div className="user-school">{school}</div>}
      </div>
    </a>
  );
}

/** Page buttons: first, last and two pages around the current one. */
export function Pagination({ total, page, pageSize, onChange }: { total: number; page: number; pageSize: number; onChange: (page: number) => void }) {
  const totalPages = Math.ceil(total / pageSize);
  if (!(totalPages > 1)) return null;
  const pages = [...new Set([1, totalPages, page - 2, page - 1, page, page + 1, page + 2])]
    .filter(number => number >= 1 && number <= totalPages).sort((a, b) => a - b);
  return (
    <nav className="pagination-wrapper" aria-label="Phân trang">
      <button type="button" className="page-btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>← Trang trước</button>
      {pages.map((number, index) => (
        <span key={number} style={{ display: 'contents' }}>
          {index > 0 && number > pages[index - 1] + 1 && <span className="page-dots">...</span>}
          <button type="button" className={`page-btn${number === page ? ' active' : ''}`} aria-current={number === page ? 'page' : undefined} onClick={() => onChange(number)}>{number}</button>
        </span>
      ))}
      <button type="button" className="page-btn" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Trang sau →</button>
    </nav>
  );
}

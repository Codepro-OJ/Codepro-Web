import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { useApi } from '@/lib/api';
import { adminHref, caApi, onContestChanged, readContestKey, statusOf, type Envelope } from './model';

export type Section = 'dashboard' | 'settings' | 'problems' | 'participants' | 'submissions' | 'ranking'
  | 'announcements' | 'clarifications' | 'jury' | 'reports' | 'anti-cheat' | 'audit';

const SECTIONS: { id: Section; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Bảng Điều Khiển (Dashboard)', icon: 'chart' },
  { id: 'settings', label: 'Cấu Hình & Lịch Thi', icon: 'settings' },
  { id: 'problems', label: 'Quản Lý Bài Tập', icon: 'edit' },
  { id: 'participants', label: 'Thí Sinh & Đội Thi', icon: 'users' },
  { id: 'submissions', label: 'Bài Nộp & Rejudge', icon: 'document' },
  { id: 'ranking', label: 'Bảng Điểm & Freeze', icon: 'trophy' },
  { id: 'announcements', label: 'Thông Báo Kỳ Thi', icon: 'bell' },
  { id: 'clarifications', label: 'Hỏi Đáp (Clarification)', icon: 'bubble' },
  { id: 'jury', label: 'Cụm Máy Chấm (Jury)', icon: 'judge' },
  { id: 'reports', label: 'Báo Cáo & Thống Kê', icon: 'chart' },
  { id: 'anti-cheat', label: 'Bot Chống Gian Lận', icon: 'shield' },
  { id: 'audit', label: 'Nhật Ký Kiểm Toán (Audit)', icon: 'shield' },
];

interface ContestTimes { start_time: string; end_time: string; hide_scoreboard: boolean }

function StatusBadge({ contestKey }: { contestKey: string }) {
  const contest = useApi<Envelope<ContestTimes>>(caApi(contestKey, '/settings'));
  const { reload } = contest;
  useEffect(() => onContestChanged(() => void reload()), [reload]);
  const data = contest.data?.data;
  // Without the contest times there is nothing true to show, so the badge stays out.
  if (!data) return contest.loading ? <span className="ca-badge ca-badge-running">LOADING</span> : null;
  if (data.hide_scoreboard) return <span className="ca-badge ca-badge-frozen">FROZEN</span>;
  const status = statusOf(data.start_time, data.end_time);
  if (status === 'RUNNING') return <span className="ca-badge ca-badge-running">● Running</span>;
  if (status === 'UPCOMING') return <span className="ca-badge ca-badge-upcoming">⏳ Upcoming</span>;
  return <span className="ca-badge ca-badge-finished">✓ Finished</span>;
}

/**
 * Sidebar and header of one contest's admin area. Contest roles (not only staff) may use it,
 * so it does not use AdminGuard: every request is checked by the contest-admin API.
 */
export function ContestAdminLayout({ active, title, subtitle, mainClassName = '', children }: {
  active: Section;
  title: string;
  subtitle: (contestKey: string) => string;
  mainClassName?: string;
  children: (contestKey: string) => ReactNode;
}) {
  const [key] = useState(readContestKey);
  const publicHref = `/contests/${encodeURIComponent(key)}`;

  return (
    <>
      <Navbar />
      <div className="ca-layout">
        <aside className="ca-sidebar">
          <div className="ca-sidebar-brand">
            <img src="/frontend/assets/icons/favicon.svg" width="32" height="32" alt="" />
            <div>
              <div className="ca-brand-title">Contest Admin <span className="ca-brand-badge">OJ</span></div>
              <div style={{ fontSize: '.68rem', color: 'var(--color-text-dim)', fontFamily: 'monospace' }} translate="no">{key}</div>
            </div>
          </div>
          <nav aria-label="Quản trị kỳ thi" style={{ display: 'contents' }}>
            <div className="ca-sidebar-group">Quản trị kỳ thi</div>
            {key && SECTIONS.map(section => (
              <a key={section.id} href={adminHref(key, section.id)} className={`ca-nav-item${active === section.id ? ' active' : ''}`} aria-current={active === section.id ? 'page' : undefined}>
                <Icon name={section.icon} />
                <span>{section.label}</span>
              </a>
            ))}
          </nav>
          <div style={{ marginTop: 'auto', paddingTop: '1.25rem', borderTop: '1px solid var(--color-border-subtle)' }}>
            <a href="/admin/menu" className="ca-nav-item" style={{ color: 'var(--color-danger)', fontWeight: 700 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }} aria-hidden="true"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
              <span>Menu Quản Trị</span>
            </a>
            {key && (
              <a href={publicHref} target="_blank" rel="noopener" className="ca-nav-item" style={{ color: 'var(--color-primary)' }}>
                <Icon name="arrow-left" />
                <span>Trang thi công khai →</span>
              </a>
            )}
            <a href="/admin/contests" className="ca-nav-item" style={{ color: 'var(--color-text-muted)', fontSize: '.8rem' }}>
              <span>← Đổi kỳ thi khác</span>
            </a>
          </div>
        </aside>

        <main className={`ca-main ${mainClassName}`.trim()}>
          <div className="ca-topbar">
            <div className="ca-title-block">
              <h1>
                <span>{title}</span>
                {key && <span className="ca-badge ca-badge-upcoming" style={{ fontFamily: 'monospace' }} translate="no">{key}</span>}
                {key && <StatusBadge contestKey={key} />}
              </h1>
              {key && <div className="ca-subtitle">{subtitle(key)}</div>}
            </div>
            <div className="ca-topbar-actions">
              <a href="/admin/menu" className="ca-btn ca-btn-secondary" style={{ borderColor: 'rgba(239,68,68,0.4)', color: 'var(--color-danger)' }} title="Trở về Menu Quản Trị">
                ⊞ Menu Admin
              </a>
              {key && <a href={publicHref} target="_blank" rel="noopener" className="ca-btn ca-btn-secondary">Xem trang thi</a>}
            </div>
          </div>
          {key ? children(key) : (
            <div className="ca-panel" role="alert">
              <div className="ca-panel-body" style={{ textAlign: 'center', padding: '2.5rem' }}>
                <p style={{ color: 'var(--color-text-muted)' }}>Địa chỉ trang thiếu mã kỳ thi.</p>
                <a href="/admin/contests" className="ca-btn ca-btn-primary">← Chọn kỳ thi</a>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}

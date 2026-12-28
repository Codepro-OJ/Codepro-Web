import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { useApi } from '@/lib/api';
import { getUser, getUsername, isPlatformAdmin, loginUrl } from '@/lib/auth';
import { usePageTitle } from '@/lib/page';
import { profileUsername, rankColor, type Overview } from './model';

export type ProfileTab = 'overview' | 'submissions' | 'contests' | 'problems' | 'rating' | 'organizations' | 'achievements' | 'activity' | 'blog' | 'settings';

const TABS: { id: ProfileTab; label: string; icon: string; path: string }[] = [
  { id: 'overview', label: 'Tổng quan', icon: 'home', path: '' },
  { id: 'submissions', label: 'Bài nộp', icon: 'document', path: '/submissions' },
  { id: 'contests', label: 'Kỳ thi', icon: 'trophy', path: '/contests' },
  { id: 'problems', label: 'Bài tập', icon: 'code', path: '/problems' },
  { id: 'rating', label: 'Rating', icon: 'chart', path: '/rating' },
  { id: 'organizations', label: 'Tổ chức', icon: 'building', path: '/organizations' },
  { id: 'achievements', label: 'Danh hiệu', icon: 'award', path: '/achievements' },
  { id: 'activity', label: 'Hoạt động', icon: 'bolt', path: '/activity' },
  { id: 'blog', label: 'Blog', icon: 'edit', path: '/blog' },
];

const safeAvatar = (value: string) => {
  try {
    const url = new URL(value, location.origin);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
};

function Metric({ icon, iconColor, label, value, color, small }: { icon: string; iconColor: string; label: string; value: ReactNode; color: string; small?: boolean }) {
  return (
    <div className="metric-pill">
      <div className="label"><Icon name={icon} color={iconColor} /> {label}</div>
      <div className="val" style={{ color, ...(small ? { fontSize: '1.05rem' } : {}) }}>{value}</div>
    </div>
  );
}

function ProfileHeader({ data, tab, owner }: { data: Overview; tab: ProfileTab; owner: boolean }) {
  const { profile: p, statistics: s, rating: r } = data;
  const ratingValue = typeof r.rating === 'number' ? r.rating : typeof p.rating === 'number' ? p.rating : null;
  const color = rankColor(p.rank, ratingValue);
  const rated = s.contests > 0 || r.contest_count > 0;
  const rank = rated ? p.rank || r.rank || 'Newbie' : 'Unrated';
  const avatar = safeAvatar(p.avatar);
  const github = /^[A-Za-z0-9-]{1,39}$/.test(p.github || '') ? p.github : '';
  const base = `/profile/${encodeURIComponent(p.username)}`;
  const tabs = owner ? [...TABS, { id: 'settings' as const, label: 'Cài đặt', icon: 'settings', path: '/settings' }] : TABS;
  return (
    <>
      <div className="profile-hero">
        <div className="profile-header-top">
          <div className="profile-avatar-wrap">
            {avatar ? <img src={avatar} className="profile-avatar-img" style={{ borderColor: color }} alt={p.username} />
              : <div className="profile-avatar-img" aria-hidden="true" style={{ borderColor: color, background: `color-mix(in srgb, ${color} 13%, transparent)`, color }}>{Array.from(p.username || 'U')[0].toUpperCase()}</div>}
          </div>
          <div className="profile-info-main">
            <div className="profile-name-row">
              <h1 className="profile-username" style={{ color, display: 'inline-flex', alignItems: 'center' }} translate="no">
                {p.username}
                {p.is_verified && (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ verticalAlign: 'middle', marginLeft: 6, display: 'inline-block' }} role="img" aria-label="Tài khoản đã xác minh">
                    <title>Tài khoản đã xác minh chính chủ (Tích xanh CodeProOJ)</title>
                    <path d="M9 12L11 14L15 10M12 3L13.91 4.26L16.14 3.73L17.55 5.48L19.78 5.74L20.31 7.97L22.06 9.38L21.53 11.61L22.79 13.52L21.53 15.43L22.06 17.66L20.31 19.07L19.78 21.3L17.55 21.56L16.14 23.31L13.91 22.78L12 24.04L10.09 22.78L7.86 23.31L6.45 21.56L4.22 21.3L3.69 19.07L1.94 17.66L2.47 15.43L1.21 13.52L2.47 11.61L1.94 9.38L3.69 7.97L4.22 5.74L6.45 5.48L7.86 3.73L10.09 4.26L12 3Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M8.5 12.5L11 15L16 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </h1>
              <span className="profile-rank-badge" style={{ background: `color-mix(in srgb, ${color} 13%, transparent)`, color, borderColor: `color-mix(in srgb, ${color} 33%, transparent)` }}>{`★ ${rank}`}</span>
            </div>
            <div className="profile-fullname" translate="no">{p.display_name && p.display_name !== p.username ? p.display_name : 'Lập trình viên'}</div>
            <div className="profile-tags">
              {p.country && <span className="profile-tag-item"><Icon name="globe" /> <span translate="no">{p.country}</span></span>}
              {p.school && <span className="profile-tag-item"><Icon name="graduation-cap" /> <span translate="no">{p.school}</span></span>}
              {p.organization && <span className="profile-tag-item"><Icon name="building" /> <span translate="no">{p.organization}</span></span>}
              {github && <a href={`https://github.com/${github}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)', textDecoration: 'none' }} className="profile-tag-item"><Icon name="github" /> <span translate="no">{github}</span></a>}
            </div>
            {p.bio ? <p className="profile-bio" translate="no">{p.bio}</p> : <p className="profile-bio" style={{ fontStyle: 'italic', opacity: 0.7 }}>Chưa có tiểu sử giới thiệu.</p>}
          </div>
          {owner && (
            <div className="profile-header-actions">
              <a href={`${base}/settings`} className="btn-profile-act"><Icon name="settings" /> Cài đặt</a>
            </div>
          )}
        </div>
        <div className="profile-metrics-row">
          <Metric icon="star" iconColor="var(--color-warning)" label="Rating" value={rated ? r.rating || p.rating || 0 : 0} color={color} />
          <Metric icon="trophy" iconColor="var(--color-warning)" label="Cấp bậc" value={rank} color={color} small />
          <Metric icon="check" iconColor="var(--color-success)" label="Đã giải" value={s.solved_problems ?? p.solved_count ?? 0} color="var(--color-success)" />
          <Metric icon="document" iconColor="var(--color-primary)" label="Tổng bài nộp" value={s.total_submissions ?? 0} color="var(--color-primary)" />
          <Metric icon="award" iconColor="var(--color-success)" label="Tỷ lệ AC" value={`${s.ac_rate ?? 0}%`} color="var(--color-success)" />
          <Metric icon="flag" iconColor="var(--color-warning)" label="Kỳ thi" value={s.contests ?? 0} color="var(--color-warning)" />
        </div>
      </div>
      <nav className="profile-tabs-nav" aria-label="Mục hồ sơ">
        {tabs.map(item => (
          <a key={item.id} href={`${base}${item.path}`} className={`profile-tab-btn${tab === item.id ? ' active' : ''}`} aria-current={tab === item.id ? 'page' : undefined}>
            <Icon name={item.icon} /> {item.label}
          </a>
        ))}
      </nav>
    </>
  );
}

const muted = { textAlign: 'center', color: 'var(--color-text-muted)', padding: '3rem' } as const;

/**
 * Navbar, profile header and tabs for one user; `children` renders the tab body once the profile loaded.
 * `title(name)` builds the document title from "Display (@user)".
 */
export function ProfileLayout({ tab, title, loadingText = 'Đang tải thông tin hồ sơ...', children }: {
  tab: ProfileTab; title: (name: string) => string; loadingText?: string; children: (data: Overview, username: string) => ReactNode;
}) {
  const [username] = useState(() => profileUsername(getUsername()));
  const overview = useApi<Overview>(username ? `/api/v1/users/${encodeURIComponent(username)}` : null);
  const data = overview.data;
  const viewer = getUser();
  // Display only: the settings API decides who may read or change settings.
  const owner = Boolean(data && ((viewer?.username || '').toLowerCase() === data.profile.username.toLowerCase() || isPlatformAdmin(viewer)));
  usePageTitle(data ? title(`${data.profile.display_name || username} (@${username})`) : 'Hồ sơ người dùng | CodeProOJ');

  useEffect(() => { if (!username) location.replace(loginUrl()); }, [username]);

  let body: ReactNode;
  if (overview.error?.status === 404) {
    body = (
      <div className="profile-card" style={{ textAlign: 'center', padding: '4rem' }} role="alert">
        <h2 style={{ color: 'var(--color-danger)', marginBottom: '0.5rem' }}>Không tìm thấy người dùng</h2>
        <p style={{ color: 'var(--color-text-muted)' }}>{`Tài khoản "${username}" không tồn tại trên hệ thống.`}</p>
        <a href="/" style={{ display: 'inline-block', marginTop: '1rem', color: 'var(--color-primary)' }}>← Về trang chủ</a>
      </div>
    );
  } else if (overview.error) {
    body = <div style={{ ...muted, color: 'var(--color-danger)' }} role="alert">{`Không tải được hồ sơ: ${overview.error.message}`}</div>;
  } else if (!data) {
    body = <div style={muted} role="status">{loadingText}</div>;
  } else {
    body = <><ProfileHeader data={data} tab={tab} owner={owner} />{children(data, data.profile.username)}</>;
  }

  return (
    <>
      <Navbar />
      <main className="profile-container">{body}</main>
    </>
  );
}

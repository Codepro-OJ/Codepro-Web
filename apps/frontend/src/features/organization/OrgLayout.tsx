import { useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { useApi } from '@/lib/api';
import { usePageTitle } from '@/lib/page';
import { joinOrg, leaveOrg, orgApi, orgPage, orgSlug, safeUrl, type Envelope, type Organization } from './model';

const BADGE_PATH = 'M9 12L11 14L15 10M12 3L13.91 4.26L16.14 3.73L17.55 5.48L19.78 5.74L20.31 7.97L22.06 9.38L21.53 11.61L22.79 13.52L21.53 15.43L22.06 17.66L20.31 19.07L19.78 21.3L17.55 21.56L16.14 23.31L13.91 22.78L12 24.04L10.09 22.78L7.86 23.31L6.45 21.56L4.22 21.3L3.69 19.07L1.94 17.66L2.47 15.43L1.21 13.52L2.47 11.61L1.94 9.38L3.69 7.97L4.22 5.74L6.45 5.48L7.86 3.73L10.09 4.26L12 3Z';

export function VerifiedIcon({ size = 14, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style} role="img" aria-label="Đã xác minh">
      <path d={BADGE_PATH} fill="#38BDF8" stroke="#0284C7" strokeWidth="1.2" />
      <path d="M8.5 12.5L11 15L16 9" stroke="white" strokeWidth="2" />
    </svg>
  );
}

export function LockIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

const TABS = [
  { id: 'overview', icon: 'home', label: 'Tổng quan' },
  { id: 'contests', icon: 'trophy', label: 'Cuộc thi', count: (org: Organization) => org.contest_count || 0 },
  { id: 'problems', icon: 'code', label: 'Bài tập', count: (org: Organization) => org.problem_count || 0 },
  { id: 'members', icon: 'users', label: 'Thành viên', count: (org: Organization) => (org.member_count || 0).toLocaleString() },
  { id: 'ranking', icon: 'chart', label: 'Bảng xếp hạng' },
  { id: 'blog', icon: 'file-text', label: 'Blog / Tin tức' },
  { id: 'announcements', icon: 'bell', label: 'Thông báo' },
  { id: 'activity', icon: 'activity', label: 'Hoạt động' },
];

function OrgHeader({ org, tab }: { org: Organization; tab: string }) {
  const [busy, setBusy] = useState(false);
  const logo = safeUrl(org.logo) || '/frontend/assets/icons/org-default.svg';
  const website = safeUrl(org.website);
  const adminHref = `/frontend/html/organization/admin/index.html?org=${encodeURIComponent(org.slug)}`;
  const act = async (action: (slug: string) => Promise<void>) => {
    setBusy(true);
    await action(org.slug);
    setBusy(false);
  };
  return (
    <>
      {org.can_manage === true && (
        <a id="orgAdminFloatingShortcut" href={adminHref} title="Lối tắt Bảng Điều Khiển Quản Trị Tổ Chức (Dành riêng cho Admin)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }} aria-hidden="true"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
          <span>{`Quản trị ${org.short_name || org.name || 'Tổ chức'}`}</span>
        </a>
      )}
      <div className="org-hero-card">
        <div className="org-hero-cover" />
        <div className="org-hero-body">
          <div className="org-hero-profile">
            <div className="org-hero-logo"><img src={logo} alt={org.name} /></div>
            <div className="org-hero-info">
              <div className="org-hero-title-row">
                <h1 className="org-hero-name" translate="no">{org.short_name || org.name}</h1>
                {org.verified && <span className="org-verified-badge" title="Tổ chức chính chủ được xác minh"><VerifiedIcon style={{ verticalAlign: 'middle' }} /> Đã xác minh</span>}
              </div>
              <div className="org-hero-fullname" translate="no">{org.name}</div>
              <div className="org-hero-meta">
                <span className="org-hero-meta-item"><Icon name="user" /> <strong>{(org.member_count || 0).toLocaleString()}</strong> thành viên</span>
                {website && (
                  <span className="org-hero-meta-item">
                    <Icon name="globe" /> <a href={website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)' }} translate="no">{org.website!.replace(/^https?:\/\//, '')}</a>
                  </span>
                )}
                {org.user_role && <span className="org-hero-meta-item" style={{ color: 'var(--color-info)' }}><Icon name="award" /> Vai trò: <strong>{org.user_role}</strong></span>}
              </div>
            </div>
          </div>
          <div className="org-hero-actions">
            {org.user_role ? (
              <button type="button" className="btn-org-outline" style={{ color: 'var(--color-danger)', borderColor: 'rgba(239, 68, 68, 0.4)' }} disabled={busy} onClick={() => void act(leaveOrg)}>
                <Icon name="logout" /> Rời tổ chức
              </button>
            ) : (
              <button type="button" className="btn-org-cta" disabled={busy} onClick={() => void act(joinOrg)}><Icon name="plus" /> Tham gia tổ chức</button>
            )}
            {org.can_manage === true && (
              <a href={adminHref} className="btn-org-admin" style={{ boxShadow: '0 4px 14px color-mix(in srgb, var(--color-accent) 40%, transparent)' }} title="Lối tắt Quản trị Tổ chức (Dành riêng cho Admin)">
                <Icon name="settings" /> Quản trị Tổ chức
              </a>
            )}
          </div>
        </div>
      </div>
      <nav className="org-tabs-card" aria-label="Mục của tổ chức">
        {TABS.map(item => (
          <a key={item.id} href={orgPage(org.slug, item.id)} className={`org-tab-link${tab === item.id ? ' active' : ''}`} aria-current={tab === item.id ? 'page' : undefined}>
            <Icon name={item.icon} /> {item.label}
            {item.count && <span className="org-tab-badge">{item.count(org)}</span>}
          </a>
        ))}
      </nav>
    </>
  );
}

/**
 * Public organization frame: navbar, hero header and tabs. The header only appears once the
 * organization has loaded; `children` receive it (null while loading or when it failed to load).
 */
export function OrgLayout({ tab, title, children, style }: {
  tab: string; title: string; style?: CSSProperties;
  children: (slug: string, org: Organization | null, failed: boolean) => ReactNode;
}) {
  const [slug] = useState(orgSlug);
  const detail = useApi<Envelope<Organization>>(orgApi(slug));
  const org = detail.data?.data || null;
  usePageTitle(tab === 'overview' && org ? `${org.name} | CodeProOJ` : title);
  return (
    <>
      <Navbar />
      <main className="org-container" style={style}>
        {org && <OrgHeader org={org} tab={tab} />}
        {children(slug, org, Boolean(detail.error))}
      </main>
    </>
  );
}

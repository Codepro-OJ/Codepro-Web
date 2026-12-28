import type { CSSProperties, ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';

/** Stylesheets shared by every community page; `extra` goes where the legacy page put feed.css or forum.css. */
export const communityCss = (extra?: 'feed' | 'forum') => [
  '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
  '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
  '/frontend/css/components/card.css', '/frontend/css/responsive/mobile.css', '/frontend/css/community/community.css',
  ...(extra ? [`/frontend/css/community/${extra}.css`] : []),
  '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
];

const BASE = '/frontend/html/community';
export const LINKS = {
  home: { href: `${BASE}/home/index.html`, icon: 'home', label: 'Trang chủ Feed' },
  forum: { href: `${BASE}/forum/index.html`, icon: 'send', label: 'Diễn đàn thảo luận' },
  groups: { href: `${BASE}/groups/index.html`, icon: 'users', label: 'Nhóm & CLB Tin học' },
  notifications: { href: `${BASE}/notifications/index.html`, icon: 'bell', label: 'Thông báo' },
};

export interface MenuLink { href: string; icon?: string; label: string; active?: boolean; back?: boolean }

export function SideMenu({ title, links }: { title: string; links: MenuLink[] }) {
  return (
    <div className="comm-sidebar-card">
      <div className="comm-sidebar-title">{title}</div>
      <nav className="comm-nav-list" aria-label={title}>
        {links.map(link => (
          <a key={link.href} href={link.href} className={`comm-nav-link${link.active ? ' active' : ''}`} aria-current={link.active ? 'page' : undefined}>
            <span aria-hidden="true">{link.back ? '←' : <Icon name={link.icon || 'arrow-right'} size={16} />}</span> {link.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

/** Navbar plus the community grid; `left` fills the left sidebar, children are the main column (and right sidebar). */
export function CommunityPage({ left, layoutStyle, children }: { left: ReactNode; layoutStyle?: CSSProperties; children: ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="comm-layout" style={layoutStyle}>
        <aside className="comm-left-sidebar">{left}</aside>
        {children}
      </div>
    </>
  );
}

export const TWO_COLUMNS: CSSProperties = { gridTemplateColumns: '240px 1fr' };
export const SPAN_TWO: CSSProperties = { gridColumn: 'span 2' };
const labelStyle: CSSProperties = { display: 'block', color: 'var(--color-text-secondary)', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.4rem' };

export function Field({ id, label, last, children }: { id: string; label: string; last?: boolean; children: ReactNode }) {
  return (
    <div style={{ marginBottom: last ? '1.5rem' : '1.2rem' }}>
      <label htmlFor={id} style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}

export const muted: CSSProperties = { color: 'var(--color-text-muted)', padding: '2rem' };
export const dim: CSSProperties = { color: 'var(--color-text-dim)', fontSize: '0.85rem' };

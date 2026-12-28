import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { getToken, getUser, isPlatformAdmin, logout, type User } from '@/lib/auth';
import { getLang, toggleLang } from '@/lib/i18n';
import { Icon } from './Icon';

declare global {
  interface Window {
    CPTheme: { getResolvedTheme(): 'light' | 'dark'; cycleTheme(): string };
  }
}

const NAV_ITEMS = [
  { label: 'Trang chủ', icon: 'home', href: '/', match: [] },
  { label: 'Bài tập', icon: 'code', href: '/problems', match: ['/problems', '/frontend/html/problem'] },
  { label: 'Cuộc thi', icon: 'trophy', href: '/contests', match: ['/contests', '/frontend/html/contest'] },
  { label: 'Xếp hạng', icon: 'award', href: '/ranking', match: ['/ranking', '/frontend/html/ranking'] },
  { label: 'Tổ chức', icon: 'shield', href: '/organizations', match: ['/organizations', '/frontend/html/organization'] },
  { label: 'Bài nộp', icon: 'send', href: '/submissions', match: ['/submissions', '/frontend/html/submission'] },
];

function ThemeToggle() {
  const [theme, setTheme] = useState(() => window.CPTheme.getResolvedTheme());
  useEffect(() => {
    const update = () => setTheme(window.CPTheme.getResolvedTheme());
    window.addEventListener('cp-theme-changed', update);
    return () => window.removeEventListener('cp-theme-changed', update);
  }, []);
  const title = theme === 'light' ? 'Chế độ: Sáng (Light)' : 'Chế độ: Tối (Dark)';
  return (
    <button type="button" className="btn-nav-control" title={title} aria-label={title} onClick={() => window.CPTheme.cycleTheme()}>
      <span className="theme-icon-wrap"><Icon name={theme === 'light' ? 'fi-rr-sun' : 'fi-rr-moon'} size={18} /></span>
    </button>
  );
}

function SystemBanner() {
  const [system, setSystem] = useState<{ maintenance_mode?: boolean; announcement_active?: boolean; global_announcement?: string }>({});
  useEffect(() => {
    api('/api/v2/admin/system').then(body => setSystem(body?.data || {})).catch(() => {});
  }, []);
  if (system.maintenance_mode) {
    return (
      <div role="status" style={{ background: '#b91c1c', color: '#fff', textAlign: 'center', padding: '0.65rem 1rem', fontSize: '0.88rem', fontWeight: 700, borderBottom: '2px solid #ef4444' }}>
        ⚠️ HỆ THỐNG ĐANG TRONG CHẾ ĐỘ BẢO TRÌ NÂNG CẤP MÁY CHẤM. VUI LÒNG QUAY LẠI SAU.
      </div>
    );
  }
  if (!system.announcement_active || !system.global_announcement) return null;
  return (
    <div role="status" style={{ background: 'color-mix(in srgb, var(--color-primary) 15%, transparent)', borderBottom: '1px solid color-mix(in srgb, var(--color-primary) 30%, transparent)', color: 'var(--color-primary)', textAlign: 'center', padding: '0.5rem 1rem', fontSize: '0.85rem', fontWeight: 600 }}>
      {system.global_announcement}
    </div>
  );
}

/** `verifiedUser` is the profile AdminGuard just read from the server. */
export function Navbar({ verifiedUser }: { verifiedUser?: User }) {
  const [open, setOpen] = useState(false);
  const cached = getUser();
  const user = verifiedUser || (getToken() ? cached : null);
  const admin = isPlatformAdmin(user);
  const path = location.pathname.toLowerCase();
  const inAdmin = path.startsWith('/admin');
  const signedIn = Boolean(user);

  // Keep the cached profile in sync with the server.
  useEffect(() => {
    if (!signedIn || verifiedUser) return;
    api('/api/v1/auth/me').then(body => {
      if (body?.authenticated && body.user) {
        localStorage.setItem('user', JSON.stringify({ ...getUser(), ...body.user, rating: parseInt(body.user.rating, 10) || 0 }));
      }
    }).catch(() => {});
  }, [signedIn, verifiedUser]);

  return (
    <>
      <header className={`navbar${open ? ' nav-open' : ''}`}>
        <div className="container nav-container">
          <div className="nav-left-group">
            <a href="/" className="nav-brand">
              <img src="/frontend/assets/logos/mark-on-dark.svg" width="28" height="22" alt="" />
              <span className="brand-text">CodeProOJ</span>
            </a>
            {admin && (
              <a href="/admin/menu" className={`nav-admin-link${inAdmin ? ' active' : ''}`} id="navAdminMenuLink" title="Menu Quản Trị Hệ Thống (Dành riêng cho Admin)"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0.25rem 0.75rem', borderRadius: 6, fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap',
                  background: 'var(--color-danger-bg)', color: 'var(--color-danger)',
                  border: `1px solid ${inAdmin ? 'var(--color-danger)' : 'transparent'}` }}>
                <Icon name="dashboard" size={15} />
                <span>Menu Admin</span>
              </a>
            )}
          </div>
          <button type="button" className="nav-menu-toggle" aria-label={open ? 'Đóng menu' : 'Mở menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <div className="nav-right-group">
            <ul className="nav-links">
              {NAV_ITEMS.map(item => {
                const active = item.match.length ? item.match.some(prefix => path.startsWith(prefix)) : path === item.href;
                return (
                  <li key={item.href}>
                    <a href={item.href} className={active ? 'active' : ''} style={{ whiteSpace: 'nowrap' }}>
                      <Icon name={item.icon} size={16} /><span className="nav-text">{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="nav-actions">
              <div className="nav-switchers">
                <ThemeToggle />
                <button type="button" className="btn-nav-control" title={getLang() === 'vi' ? 'Chuyển sang English' : 'Switch to Tiếng Việt'} onClick={toggleLang}>
                  <span className="lang-text">{getLang().toUpperCase()}</span>
                </button>
              </div>
              {user ? (
                <div className="nav-account-actions">
                  <a href={`/profile/${encodeURIComponent(user.username)}`} className="nav-account-link" aria-label={`Hồ sơ của ${user.username}`} title={`Hồ sơ của ${user.username}`}>
                    <span className="nav-account-avatar" aria-hidden="true">{Array.from(user.username)[0].toUpperCase()}</span>
                    <span className="nav-account-name" translate="no">{user.username}</span>
                  </a>
                  <button type="button" onClick={logout} className="btn-nav-control nav-logout-button">Đăng xuất</button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <a href="/frontend/html/auth/login.html" className="btn-nav-control" style={{ fontSize: '0.88rem', fontWeight: 600, padding: '0.35rem 0.75rem' }}>Đăng nhập</a>
                  <a href="/frontend/html/auth/register.html" className="btn-nav-control" style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)', fontSize: '0.85rem', fontWeight: 600, padding: '0.35rem 0.85rem', borderColor: 'transparent' }}>Đăng ký</a>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      {admin && <SystemBanner />}
    </>
  );
}

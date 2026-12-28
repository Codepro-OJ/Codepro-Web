import type { ReactNode } from 'react';
import { AdminGuard } from './AdminGuard';
import { Icon } from './Icon';

const GROUPS: [string, { href: string; icon: string; label: string; badge?: string }[]][] = [
  ['Hệ thống & Giám sát', [
    { href: '/admin', icon: 'chart', label: 'Bảng tổng quan' },
    { href: '/admin/judge', icon: 'judge', label: 'Cụm máy chấm' },
    { href: '/admin/security', icon: 'shield', label: 'Bảo mật & WAF', badge: 'WAF ON' },
  ]],
  ['Nội dung thi & Đề bài', [
    { href: '/admin/problems', icon: 'edit', label: 'Kho bài tập' },
    { href: '/admin/problems/create', icon: 'plus', label: 'Thêm bài tập mới' },
    { href: '/admin/contests', icon: 'trophy', label: 'Quản lý kỳ thi' },
    { href: '/admin/contests/create', icon: 'plus', label: 'Tạo kỳ thi mới' },
    { href: '/admin/blogs', icon: 'edit', label: 'Quản lý Blog & Bài viết' },
  ]],
  ['Người dùng & Vận hành', [
    { href: '/admin/organizations', icon: 'shield', label: 'Quản lý Tổ chức' },
    { href: '/admin/users', icon: 'users', label: 'Người dùng & Phân quyền' },
    { href: '/admin/submissions', icon: 'document', label: 'Lịch sử bài nộp' },
    { href: '/admin/settings', icon: 'settings', label: 'Cấu hình & Bảo trì' },
  ]],
];

/** Sidebar frame of the admin area. `active` is the href of the current menu item. */
export function AdminLayout({ active, children }: { active: string; children: ReactNode }) {
  return (
    <AdminGuard>{() => (
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <a href="/admin" className="admin-brand">
            <img src="/frontend/assets/icons/favicon.svg" width="32" height="32" alt="" />
            <div>
              <div className="brand-title">CodeProOJ <span className="brand-badge">ADMIN</span></div>
              <div style={{ fontSize: '.7rem', color: 'var(--color-text-muted)' }}>CodeProOJ Control Center</div>
            </div>
          </a>
          {GROUPS.map(([title, items]) => (
            <nav key={title} aria-label={title}>
              <div className="nav-group-title">{title}</div>
              {items.map(item => (
                <a key={item.href} href={item.href} className={`admin-nav-item${item.href === active ? ' active' : ''}`} aria-current={item.href === active ? 'page' : undefined}>
                  <Icon name={item.icon} /> {item.label}
                  {item.badge && <span className="nav-badge" style={{ background: '#10b981', color: '#fff' }}>{item.badge}</span>}
                </a>
              ))}
            </nav>
          ))}
        </aside>
        <main className="admin-main">{children}</main>
      </div>
    )}</AdminGuard>
  );
}

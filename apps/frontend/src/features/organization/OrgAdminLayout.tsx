import { useState, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { useApi } from '@/lib/api';
import { loginUrl } from '@/lib/auth';
import { orgApi, orgPage, orgSlug, type Envelope, type Organization } from './model';

const NAV = [
  { id: 'dashboard', label: 'Tổng quan (Dashboard)', icon: 'home', path: 'admin' },
  { id: 'settings', label: 'Cài đặt Tổ chức', icon: 'settings', path: 'admin/settings' },
  { id: 'members', label: 'Quản lý Thành viên', icon: 'users', path: 'admin/members' },
  { id: 'roles', label: 'Vai trò & Cấp bậc', icon: 'shield', path: 'admin/roles' },
  { id: 'permissions', label: 'Ma trận Phân quyền', icon: 'lock', path: 'admin/permissions' },
  { id: 'contests', label: 'Gán & Quản lý Cuộc thi', icon: 'trophy', path: 'admin/contests' },
  { id: 'problems', label: 'Gán & Quản lý Bài tập', icon: 'code', path: 'admin/problems' },
  { id: 'blog', label: 'Bài viết / Blog', icon: 'file-text', path: 'admin/blog' },
  { id: 'announcements', label: 'Thông báo Chính thức', icon: 'bell', path: 'admin/announcements' },
  { id: 'invitations', label: 'Lời mời Thành viên', icon: 'mail', path: 'admin/invitations' },
  { id: 'audit-log', label: 'Nhật ký Kiểm toán (Audit)', icon: 'activity', path: 'admin/audit-log' },
];

function Sidebar({ slug, active }: { slug: string; active: string }) {
  return (
    <nav className="org-admin-sidebar" aria-label="Quản trị Tổ chức">
      <div className="org-admin-sidebar-title">Quản trị Tổ chức</div>
      {NAV.map(item => (
        <a key={item.id} href={orgPage(slug, item.path)} className={`org-admin-nav-item${active === item.id ? ' active' : ''}`} aria-current={active === item.id ? 'page' : undefined}>
          <Icon name={item.icon} /><span>{item.label}</span>
        </a>
      ))}
      <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border-subtle)' }}>
        <a href={orgPage(slug)} className="org-admin-nav-item" style={{ color: 'var(--color-primary)' }}>
          <Icon name="arrow-left" /><span>&larr; Xem trang công khai</span>
        </a>
      </div>
    </nav>
  );
}

export function AdminHeader({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <div className="org-admin-header">
      <div>
        <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--color-text)', margin: 0 }}>{title}</h2>
        <p style={{ fontSize: '.84rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{description}</p>
      </div>
      {children && <div>{children}</div>}
    </div>
  );
}

export function EmptyRow({ span, children, error = false }: { span: number; children: ReactNode; error?: boolean }) {
  return <tr><td colSpan={span} role={error ? 'alert' : undefined} style={{ textAlign: 'center', padding: '2.5rem', color: error ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>{children}</td></tr>;
}

/**
 * Organization admin frame. Organization admins need not be platform staff, so this does not use
 * AdminGuard: it shows the panel when the API reports can_manage, and the API checks every request.
 */
export function OrgAdminLayout({ active, children }: { active: string; children: (slug: string, org: Organization) => ReactNode }) {
  const [slug] = useState(orgSlug);
  const detail = useApi<Envelope<Organization>>(orgApi(slug));
  const org = detail.data?.data;
  let problem: [string, string, string] | null = null;
  if (detail.error?.status === 404) problem = [`Tổ chức "${slug}" không tồn tại. Hãy chọn một tổ chức trong Menu Admin.`, '/admin/menu', 'Quay về Menu Admin'];
  else if (detail.error) problem = ['Không tải được tổ chức hoặc phiên đăng nhập đã hết hạn.', loginUrl(), 'Đăng nhập lại'];
  else if (org && org.can_manage !== true) problem = ['Tài khoản hiện tại chưa được xác nhận quyền quản trị tổ chức này.', orgPage(slug), 'Xem trang tổ chức'];

  return (
    <>
      <Navbar />
      <main className="org-container">
        {problem ? (
          <div role="alert" style={{ margin: '1.5rem auto', padding: '1.25rem', border: '1px solid #ef4444', borderRadius: 12, background: 'var(--color-danger-bg)', color: 'var(--color-text)' }}>
            {problem[0]}
            <a href={problem[1]} style={{ display: 'block', marginTop: '.75rem', color: 'var(--color-primary)' }}>{problem[2]}</a>
          </div>
        ) : !org ? (
          <p role="status" style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--color-text-muted)' }}>Đang kiểm tra quyền quản trị...</p>
        ) : (
          <div className="org-admin-layout">
            <aside id="orgAdminSidebar"><Sidebar slug={slug} active={active} /></aside>
            <section className="org-admin-content">{children(slug, org)}</section>
          </div>
        )}
      </main>
    </>
  );
}

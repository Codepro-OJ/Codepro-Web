import { Icon } from '@/components/Icon';
import { AdminHeader, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { dateVi, orgApi, orgCss, orgPage, type AuditEntry, type Envelope } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bảng Điều Khiển Quản Trị Tổ Chức | CodeProOJ', css: orgCss({ admin: true }) };

interface Stats { members_count: number; contests_count: number; problems_count: number; posts_count: number; announcements_count: number }

const STATS: [keyof Stats, string, string][] = [
  ['members_count', 'Thành viên', 'var(--color-primary)'], ['contests_count', 'Cuộc thi', 'var(--color-success)'], ['problems_count', 'Bài tập', 'var(--color-warning)'],
  ['posts_count', 'Bài viết', 'var(--color-accent)'], ['announcements_count', 'Thông báo', 'var(--color-primary)'],
];
const card = { background: 'var(--color-bg)', border: '1px solid var(--color-border-subtle)', borderRadius: 10, padding: '1.25rem' };

function Dashboard({ slug, title }: { slug: string; title: string }) {
  const stats = useApi<Envelope<Stats>>(orgApi(slug, 'admin/stats/'));
  const audit = useApi<Envelope<AuditEntry[]>>(orgApi(slug, 'admin/audit-log/'));
  const logs = audit.data?.data;
  const actions: [string, string, string][] = [
    ['admin/members', 'plus', 'Thêm & Mời thành viên mới'], ['admin/contests', 'trophy', 'Gán kỳ thi vào tổ chức'],
    ['admin/problems', 'code', 'Thêm bài tập chuyên đề'], ['admin/blog', 'file-text', 'Viết bài đăng mới'],
  ];
  return (
    <>
      <AdminHeader title={`Quản Trị Tổ Chức: ${title}`} description="Tổng quan chỉ số hoạt động, quản lý thành viên, cuộc thi và nội dung tổ chức.">
        <a href="/admin/menu" className="btn-org-outline" style={{ fontSize: '.84rem', marginRight: 8, borderColor: 'rgba(239,68,68,0.4)', color: 'var(--color-danger)' }}>⊞ Menu Admin</a>
        <a href={orgPage(slug)} className="btn-org-outline" style={{ fontSize: '.84rem' }}>Trang công khai &rarr;</a>
      </AdminHeader>
      {stats.error && <p role="alert" style={{ color: 'var(--color-danger)', marginBottom: '1rem' }}>{stats.error.message}</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        {STATS.map(([key, label, color]) => (
          <div key={key} style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)', borderRadius: 10, padding: '1.25rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color }}>{stats.data ? stats.data.data[key] || 0 : '—'}</div>
            <div style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <div style={card}>
          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: '.75rem' }}>Thao Tác Nhanh</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
            {actions.map(([path, icon, label]) => (
              <a key={path} href={orgPage(slug, path)} className="btn-org-outline" style={{ justifyContent: 'flex-start' }}><Icon name={icon} /> {label}</a>
            ))}
          </div>
        </div>
        <div style={card}>
          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: '.75rem' }}>Kiểm Toán &amp; Bảo Mật</h4>
          <div style={{ fontSize: '.82rem', color: 'var(--color-text-muted)', display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
            {audit.error ? <div role="alert" style={{ color: 'var(--color-danger)' }}>{audit.error.message}</div>
              : !logs ? <div role="status">Đang tải nhật ký kiểm toán...</div>
                : !logs.length ? <div>Chưa có bản ghi kiểm toán nào.</div>
                  : logs.slice(0, 3).map(log => (
                    <div key={log.id} style={{ padding: '.4rem 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
                      <div style={{ color: 'var(--color-text)', fontWeight: 600 }} translate="no">{`${log.action}: ${log.target}`}</div>
                      <div style={{ fontSize: '.74rem', color: 'var(--color-text-dim)' }}><span translate="no">{log.actor_username}</span>{` • ${dateVi(log.created_at)}`}</div>
                    </div>
                  ))}
          </div>
          <div style={{ marginTop: '1rem' }}><a href={orgPage(slug, 'admin/audit-log')} style={{ fontSize: '.82rem', color: 'var(--color-accent)', fontWeight: 600 }}>Xem toàn bộ Audit Log &rarr;</a></div>
        </div>
      </div>
    </>
  );
}

export default function OrganizationAdminDashboard() {
  return <OrgAdminLayout active="dashboard">{(slug, org) => <Dashboard slug={slug} title={(org.short_name || slug).toUpperCase()} />}</OrgAdminLayout>;
}

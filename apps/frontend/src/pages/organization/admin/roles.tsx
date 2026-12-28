import { AdminHeader, EmptyRow, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { orgApi, orgCss, orgPage, type Envelope, type Role } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Vai trò Tổ chức | CodeProOJ', css: orgCss({ table: true, admin: true }) };

function Roles({ slug }: { slug: string }) {
  const list = useApi<Envelope<Role[]>>(orgApi(slug, 'admin/roles/'));
  const roles = list.data?.data;
  return (
    <>
      <AdminHeader title="Quản Lý Vai Trò & Cấp Bậc (Roles)" description="Danh sách các vai trò nội bộ và số lượng thành viên đang nắm giữ.">
        <a href={orgPage(slug, 'admin/permissions')} className="btn-org-cta" style={{ fontSize: '.84rem' }}>Ma trận Phân quyền &rarr;</a>
      </AdminHeader>
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%' }}>
          <thead>
            <tr><th>Tên Vai trò</th><th style={{ textAlign: 'center' }}>Màu hiển thị</th><th style={{ textAlign: 'center' }}>Số thành viên</th><th style={{ textAlign: 'center' }}>Mặc định khi vào</th><th>Quyền hạn cấp</th></tr>
          </thead>
          <tbody>
            {list.error ? <EmptyRow span={5} error>{list.error.message}</EmptyRow>
              : !roles ? <EmptyRow span={5}>Đang tải danh sách vai trò...</EmptyRow>
                : !roles.length ? <EmptyRow span={5}>Không có vai trò nào.</EmptyRow>
                  : roles.map(role => (
                    <tr key={role.id}>
                      <td><strong style={{ fontSize: '.95rem' }} translate="no">{role.name}</strong></td>
                      <td style={{ textAlign: 'center' }}>
                        <span aria-hidden="true" style={{ display: 'inline-block', width: 18, height: 18, borderRadius: 4, background: role.color, border: '1px solid var(--color-border)', verticalAlign: 'middle' }} />
                        <span style={{ fontSize: '.78rem', color: 'var(--color-text-muted)', marginLeft: 4 }} translate="no">{role.color}</span>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{role.member_count}</td>
                      <td style={{ textAlign: 'center' }}>{role.is_default ? <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>✓ Mặc định</span> : <span style={{ color: 'var(--color-text-dim)' }}>—</span>}</td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                          {role.permissions.map(permission => <span key={permission} translate="no" style={{ fontSize: '.72rem', background: 'var(--color-bg)', border: '1px solid var(--color-border)', padding: '1px 6px', borderRadius: 4, color: 'var(--color-primary)' }}>{permission}</span>)}
                        </div>
                      </td>
                    </tr>
                  ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function OrganizationAdminRoles() {
  return <OrgAdminLayout active="roles">{slug => <Roles slug={slug} />}</OrgAdminLayout>;
}

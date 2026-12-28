import { AdminHeader, EmptyRow, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { dateTimeVi, orgApi, orgCss, type AuditEntry, type Envelope } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Nhật ký Kiểm toán Tổ chức | CodeProOJ', css: orgCss({ table: true, admin: true }) };

function AuditLog({ slug }: { slug: string }) {
  const list = useApi<Envelope<AuditEntry[]>>(orgApi(slug, 'admin/audit-log/'));
  const logs = list.data?.data;
  return (
    <>
      <AdminHeader title="Nhật Ký Kiểm Toán (Audit Trail)" description="Lưu trữ mọi hành vi can thiệp dữ liệu, cập nhật phân quyền và quản trị hệ thống." />
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%', fontSize: '.88rem' }}>
          <thead>
            <tr>
              <th style={{ width: 160 }}>Hành động</th><th>Mục tiêu / Đối tượng</th><th>Người thực hiện</th>
              <th style={{ textAlign: 'center' }}>IP Address</th><th>Chi tiết</th><th style={{ textAlign: 'right', width: 150 }}>Thời gian</th>
            </tr>
          </thead>
          <tbody>
            {list.error ? <EmptyRow span={6} error>{list.error.message}</EmptyRow>
              : !logs ? <EmptyRow span={6}>Đang tải nhật ký kiểm toán...</EmptyRow>
                : !logs.length ? <EmptyRow span={6}>Chưa có bản ghi kiểm toán nào.</EmptyRow>
                  : logs.map(log => (
                    <tr key={log.id}>
                      <td><span translate="no" style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-warning)', fontSize: '.8rem', background: 'var(--color-bg)', padding: '2px 6px', borderRadius: 4, border: '1px solid var(--color-border)' }}>{log.action}</span></td>
                      <td><strong style={{ color: 'var(--color-text)' }} translate="no">{log.target}</strong></td>
                      <td style={{ color: 'var(--color-primary)', fontWeight: 600 }} translate="no">{log.actor_username}</td>
                      <td style={{ textAlign: 'center', fontFamily: 'monospace', color: 'var(--color-text-muted)', fontSize: '.8rem' }}>{log.ip || '—'}</td>
                      <td style={{ color: 'var(--color-text-secondary)', fontSize: '.84rem' }} translate="no">{log.details || '—'}</td>
                      <td style={{ textAlign: 'right', color: 'var(--color-text-dim)', fontSize: '.8rem' }}>{dateTimeVi(log.created_at)}</td>
                    </tr>
                  ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function OrganizationAdminAuditLog() {
  return <OrgAdminLayout active="audit-log">{slug => <AuditLog slug={slug} />}</OrgAdminLayout>;
}

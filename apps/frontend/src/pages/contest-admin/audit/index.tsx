import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, caApi, type Envelope } from '@/features/contest-admin/model';
import { MessageRow } from '@/features/contest-admin/ui';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Nhật Ký Kiểm Toán | Contest Admin', css: CA_CSS };

interface AuditEntry { id: number; time: string; admin: string; action: string; target_type: string; target_id: string; details: string; ip: string | null }

function AuditContent({ contestKey }: { contestKey: string }) {
  const audit = useApi<Envelope<AuditEntry[]>>(caApi(contestKey, '/audit'));
  const list = audit.data?.data;
  return (
    <div className="ca-panel">
      <div className="ca-panel-header">
        <h3 className="ca-panel-title">Nhật Ký Thao Tác Quản Trị Viên (Contest Audit Log)</h3>
        <span style={{ fontSize: '.8rem', color: 'var(--color-text-muted)', fontWeight: 700 }}>{list ? `${list.length} bản ghi` : audit.error ? '' : 'Đang tải...'}</span>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="ca-table">
          <thead>
            <tr>
              <th style={{ width: 170 }}>Thời Điểm (Time)</th>
              <th>Người Thực Hiện (Admin)</th>
              <th>Hành Động (Action)</th>
              <th>Đối Tượng (Target)</th>
              <th>Chi Tiết (Details)</th>
              <th style={{ textAlign: 'right' }}>Địa Chỉ IP</th>
            </tr>
          </thead>
          <tbody>
            {!list ? <MessageRow cols={6} error={audit.error}>Đang tải nhật ký kiểm toán...</MessageRow>
              : !list.length ? <MessageRow cols={6}>Chưa có hoạt động quản trị nào được ghi lại.</MessageRow>
                : list.map(entry => (
                  <tr key={entry.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: '.78rem', color: 'var(--color-text-muted)' }}>{entry.time}</td>
                    <td><strong style={{ color: 'var(--color-primary)' }} translate="no">{entry.admin}</strong></td>
                    <td>
                      <span translate="no" style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '.78rem', padding: '2px 7px', borderRadius: 4, background: 'var(--color-bg)', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text)' }}>{entry.action}</span>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--color-text)' }} translate="no">
                      {entry.target_type && <span style={{ color: 'var(--color-text-muted)', fontSize: '.74rem' }}>{`[${entry.target_type}] `}</span>}
                      {entry.target_id || '—'}
                    </td>
                    <td style={{ color: 'var(--color-text-secondary)', maxWidth: 320 }} translate="no">{entry.details || '—'}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '.78rem', color: 'var(--color-text-dim)' }}>{entry.ip || '—'}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ContestAudit() {
  return (
    <ContestAdminLayout active="audit" title="Nhật Ký Kiểm Toán" subtitle={key => `Ghi nhận mọi hành động thay đổi nhạy cảm trong kỳ thi ${key}`}>
      {key => <AuditContent contestKey={key} />}
    </ContestAdminLayout>
  );
}

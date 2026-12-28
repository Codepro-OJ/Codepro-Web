import { useEffect } from 'react';
import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, caApi, type Envelope } from '@/features/contest-admin/model';
import { ErrorText, MessageRow } from '@/features/contest-admin/ui';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Cụm Máy Chấm & Jury | Contest Admin', css: CA_CSS };

interface Jury {
  overall_health: 'HEALTHY' | 'UNAVAILABLE';
  queue_count: number;
  recent_queue: { id: number; user: string; problem: string; status: string }[];
}

function JuryContent({ contestKey }: { contestKey: string }) {
  const jury = useApi<Envelope<Jury>>(caApi(contestKey, '/jury'));
  const { reload } = jury;
  useEffect(() => {
    const timer = setInterval(() => { if (!document.hidden) void reload(); }, 5000);
    return () => clearInterval(timer);
  }, [reload]);
  const data = jury.data?.data;
  const healthy = data?.overall_health === 'HEALTHY';

  return (
    <>
      <div className="ca-panel">
        <div className="ca-panel-header">
          <h3 className="ca-panel-title">Trạng Thái Cụm Máy Chấm (Judge Workers)</h3>
          {data && (healthy ? <span className="ca-badge ca-badge-running">Cluster online</span>
            : <span className="ca-badge ca-badge-frozen" style={{ background: 'rgba(239,68,68,.15)', color: 'var(--color-danger)' }}>Cluster offline</span>)}
        </div>
        <div className="ca-panel-body" role={jury.error ? 'alert' : 'status'}>
          {jury.error && !data ? <span style={{ color: 'var(--color-danger)' }}><ErrorText error={jury.error} /></span>
            : !data ? <span style={{ color: 'var(--color-text-muted)' }}>Đang kết nối cụm máy chấm...</span>
              : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '.5rem 0' }}>
                    <span style={{ color: 'var(--color-text-muted)' }}>Judge Manager</span>
                    <strong style={{ color: healthy ? 'var(--color-success)' : 'var(--color-danger)' }}>{healthy ? '● ONLINE' : '● OFFLINE'}</strong>
                  </div>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '.8rem', margin: 0 }}>Máy chủ chưa cung cấp số liệu chi tiết từng worker (jobs, CPU).</p>
                </>
              )}
        </div>
      </div>

      <div className="ca-panel">
        <div className="ca-panel-header">
          <h3 className="ca-panel-title">⏳ Hàng Đợi Chấm Hiện Tại (Judge Queue)</h3>
          <span style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: '.85rem' }}>{data ? `${data.queue_count} jobs` : '—'}</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="ca-table">
            <thead>
              <tr><th>ID Bài Nộp</th><th>Thí Sinh</th><th>Mã Đề</th><th style={{ textAlign: 'center' }}>Trạng Thái</th></tr>
            </thead>
            <tbody>
              {!data ? <MessageRow cols={4} padding="2rem" error={jury.error}>Đang tải hàng đợi...</MessageRow>
                : !data.recent_queue.length ? <MessageRow cols={4} padding="2rem">Hàng đợi trống. Tất cả bài nộp đã được chấm hoàn tất.</MessageRow>
                  : data.recent_queue.map(item => (
                    <tr key={item.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-primary)' }}>#{item.id}</td>
                      <td><strong style={{ color: 'var(--color-text)' }} translate="no">{item.user}</strong></td>
                      <td><span style={{ color: 'var(--color-accent)', fontWeight: 700 }} translate="no">{item.problem}</span></td>
                      <td style={{ textAlign: 'center' }}><span className="ca-badge ca-badge-upcoming">{item.status}</span></td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default function ContestJury() {
  return (
    <ContestAdminLayout active="jury" title="Cụm Máy Chấm & Jury" subtitle={key => `Giám sát hoạt động chấm tự động kỳ thi ${key}`}>
      {key => <JuryContent contestKey={key} />}
    </ContestAdminLayout>
  );
}

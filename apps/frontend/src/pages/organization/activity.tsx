import { OrgLayout } from '@/features/organization/OrgLayout';
import { dateTimeVi, orgApi, orgCss, type Activity, type Envelope } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Hoạt động Tổ chức | CodeProOJ', css: orgCss() };

const message = { textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' } as const;

function Timeline({ slug }: { slug: string }) {
  const activity = useApi<Envelope<Activity[]>>(orgApi(slug, 'activity/'));
  const items = activity.data?.data;
  if (activity.error) return <div role="alert" style={{ ...message, color: 'var(--color-danger)' }}>{activity.error.message}</div>;
  if (!items) return <div role="status" style={message}>Đang tải nhật ký hoạt động...</div>;
  if (!items.length) return <div style={message}>Chưa có hoạt động nào được ghi nhận.</div>;
  return (
    <>
      {items.map(item => (
        <div key={item.id} style={{ position: 'relative', padding: '1rem 1.25rem', background: 'var(--color-surface)', border: '1px solid var(--color-card-border)', borderRadius: 10 }}>
          <div aria-hidden="true" style={{ position: 'absolute', left: '-2.05rem', top: '1.25rem', width: 14, height: 14, borderRadius: '50%', background: 'var(--color-primary)', border: '3px solid #0f172a' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap', gap: '.5rem' }}>
            <div style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '.95rem' }} translate="no">{item.target_title || item.action}</div>
            <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)' }}>{dateTimeVi(item.created_at)}</div>
          </div>
          <div style={{ fontSize: '.84rem', color: 'var(--color-text-secondary)' }}>
            Thực hiện bởi: <a href={`/profile/${encodeURIComponent(item.username)}`} style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }} translate="no">{item.username}</a>
          </div>
        </div>
      ))}
    </>
  );
}

export default function OrganizationActivity() {
  return (
    <OrgLayout tab="activity" title={meta.title}>
      {slug => (
        <div className="org-panel">
          <div style={{ marginBottom: '1.5rem' }}><h3 className="org-panel-title">Dòng Thời Gian &amp; Hoạt Động Của Tổ Chức</h3></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', paddingLeft: '1.5rem', borderLeft: '2px solid var(--color-border-subtle)' }}>
            <Timeline slug={slug} />
          </div>
        </div>
      )}
    </OrgLayout>
  );
}

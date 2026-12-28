import { Markdown } from '@/components/Markdown';
import { OrgLayout } from '@/features/organization/OrgLayout';
import { BADGE_COLORS, dateTimeVi, orgApi, orgCss, type Announcement, type Envelope } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Thông báo Tổ chức | CodeProOJ', css: orgCss() };

const message = { textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' } as const;

function List({ slug }: { slug: string }) {
  const list = useApi<Envelope<Announcement[]>>(orgApi(slug, 'announcements/'));
  const items = list.data?.data;
  if (list.error) return <div role="alert" style={{ ...message, color: 'var(--color-danger)' }}>{list.error.message}</div>;
  if (!items) return <div role="status" style={message}>Đang tải thông báo...</div>;
  if (!items.length) return <div style={message}>Không có thông báo nào.</div>;
  return (
    <>
      {items.map(item => (
        <div key={item.id} className="card" style={{ padding: '1.5rem', borderRadius: 12, background: 'var(--color-surface)', border: '1px solid var(--color-card-border)', display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
          <div style={{ fontSize: '1.75rem', padding: '.35rem .75rem', borderRadius: 10, background: 'rgba(255,255,255,.04)', border: '1px solid var(--color-border-subtle)' }}>📢</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.65rem', marginBottom: '.35rem', flexWrap: 'wrap' }}>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-text)', margin: 0 }} translate="no">{item.title}</h4>
              <span style={{ fontSize: '.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4, ...(BADGE_COLORS[item.badge_type] || BADGE_COLORS.info) }}>{(item.badge_type || 'info').toUpperCase()}</span>
            </div>
            <div style={{ fontSize: '.92rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '.5rem' }}><Markdown source={item.content || ''} /></div>
            <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)' }}>{`Phát hành bởi Ban Quản trị • Ngày ${dateTimeVi(item.created_at)}`}</div>
          </div>
        </div>
      ))}
    </>
  );
}

export default function OrganizationAnnouncements() {
  return (
    <OrgLayout tab="announcements" title={meta.title}>
      {slug => (
        <div className="org-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h3 className="org-panel-title">Thông Báo Chính Thức</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}><List slug={slug} /></div>
        </div>
      )}
    </OrgLayout>
  );
}

import { Icon } from '@/components/Icon';
import { ProfileLayout } from '@/features/profile/ProfileLayout';
import { profileCss } from '@/features/profile/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Dòng hoạt động | CodeProOJ', css: profileCss() };

interface Activity { type: string; title: string; description?: string; link?: string; timestamp: string; time_display?: string }

const DOT: Record<string, string> = { contest: '#f59e0b', achievement: '#10b981', blog: '#a855f7' };
/** Stored activity links are free text: only follow same-site paths. */
const safeLink = (link?: string) => (link && link.startsWith('/') && !link.startsWith('//') && !link.startsWith('/\\') ? link : '');

function Activities({ username }: { username: string }) {
  const { data, error } = useApi<{ results: Activity[] }>(`/api/v1/users/${encodeURIComponent(username)}/activity`, ['submissions']);
  const list = data?.results;
  return (
    <div className="profile-card">
      <h3 className="profile-card-title"><Icon name="bolt" /> Dòng hoạt động (Activity Timeline)</h3>
      <div className="activity-list">
        {error ? <div style={{ color: 'var(--color-danger)', padding: '1rem 0' }} role="alert">{`Không tải được hoạt động: ${error.message}`}</div>
          : !list ? <div style={{ color: 'var(--color-text-muted)', padding: '1.5rem 0' }}>Đang tải hoạt động...</div>
            : !list.length ? <div style={{ color: 'var(--color-text-muted)', padding: '1rem 0' }}>Chưa ghi nhận hoạt động nào gần đây.</div>
              : list.map((item, index) => {
                const link = safeLink(item.link);
                return (
                  <div key={`${item.timestamp}-${index}`} className="activity-item">
                    <span className="activity-dot" style={{ background: DOT[item.type] || '#3b82f6' }} />
                    <div className="activity-title" translate="no">
                      {link ? <a href={link} style={{ color: 'var(--color-text)', textDecoration: 'none' }}>{item.title}</a> : item.title}
                    </div>
                    <div className="activity-time">{`${item.time_display || 'Vừa xong'}`}</div>
                    {item.description && <div className="activity-desc">{item.description}</div>}
                  </div>
                );
              })}
      </div>
    </div>
  );
}

export default function ProfileActivityPage() {
  return (
    <ProfileLayout tab="activity" title={name => `Hoạt động - ${name}`}>
      {(_, username) => <Activities username={username} />}
    </ProfileLayout>
  );
}

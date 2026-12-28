import { Icon } from '@/components/Icon';
import { ProfileLayout } from '@/features/profile/ProfileLayout';
import { profileCss } from '@/features/profile/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Tổ chức & Trường học | CodeProOJ', css: profileCss() };

interface Membership { id: number | string; name: string; role?: string; type: 'organization' | 'school' | 'community' }

function Card({ org }: { org: Membership }) {
  const school = org.type === 'school';
  const color = school ? 'var(--color-accent)' : 'var(--color-info)';
  return (
    <div style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--profile-border)', borderRadius: 12, padding: '1.25rem', display: 'flex', gap: '1.15rem', alignItems: 'center' }}>
      <div style={{ width: 52, height: 52, flexShrink: 0, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
        background: school ? 'rgba(14, 116, 144, 0.12)' : 'rgba(56, 189, 248, 0.12)', border: `1px solid ${school ? 'rgba(14, 116, 144, 0.25)' : 'rgba(56, 189, 248, 0.25)'}` }}>
        <Icon name={school ? 'graduation-cap' : 'building'} size={24} color={color} style={{ display: 'inline-flex', lineHeight: 1 }} />
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text)', lineHeight: 1.35 }} translate="no">{org.name}</div>
        <div style={{ fontSize: '0.82rem', color: 'var(--color-primary)', fontWeight: 600, marginTop: '0.25rem' }}>{org.role || 'Thành viên'}</div>
        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginTop: '0.35rem', letterSpacing: '0.03em' }}>
          {`Loại: ${school ? 'Trường học' : 'Tổ chức / CLB'}`}
        </div>
      </div>
    </div>
  );
}

function Organizations({ username }: { username: string }) {
  const { data, error } = useApi<{ results: Membership[] }>(`/api/v1/users/${encodeURIComponent(username)}/organizations`);
  // The API adds a made-up "community" membership when the user has none; it is not a real membership.
  const list = data?.results.filter(org => org.type !== 'community');
  const message = error ? `Không tải được danh sách tổ chức: ${error.message}` : !list ? 'Đang tải tổ chức...'
    : !list.length ? 'Thành viên này chưa liên kết với tổ chức nào.' : '';
  return (
    <div className="profile-card">
      <h3 className="profile-card-title"><Icon name="building" color="var(--color-primary)" style={{ marginRight: '0.5rem' }} /> Đơn vị &amp; Tổ chức tham gia (Organizations)</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {message ? <div style={{ color: error ? 'var(--color-danger)' : 'var(--color-text-muted)', padding: list ? '1.5rem' : 0 }}>{message}</div>
          : list!.map(org => <Card key={`${org.type}-${org.id}`} org={org} />)}
      </div>
    </div>
  );
}

export default function ProfileOrganizationsPage() {
  return (
    <ProfileLayout tab="organizations" title={name => `Tổ chức - ${name}`}>
      {(_, username) => <Organizations username={username} />}
    </ProfileLayout>
  );
}

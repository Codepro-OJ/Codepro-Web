import { ProfileLayout } from '@/features/profile/ProfileLayout';
import { profileCss } from '@/features/profile/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Danh hiệu & Thành tích | CodeProOJ', css: profileCss() };

interface Achievement { key: string; name: string; description: string; icon?: string; is_unlocked: boolean; unlocked_at?: string | null }

function Achievements({ username }: { username: string }) {
  const { data, error } = useApi<{ unlocked_count: number; results: Achievement[] }>(`/api/v1/users/${encodeURIComponent(username)}/achievements`);
  const list = data?.results;
  return (
    <div className="profile-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h3 className="profile-card-title" style={{ margin: 0 }}>Huy hiệu & Thành tích (Achievements)</h3>
        <span style={{ fontSize: '0.88rem', color: 'var(--color-warning)', fontWeight: 700 }}>{list ? `Đã mở khóa: ${data!.unlocked_count || 0} / ${list.length} huy hiệu` : error ? '' : 'Đang tải...'}</span>
      </div>
      <div className="achievements-grid">
        {error ? <div style={{ color: 'var(--color-danger)' }} role="alert">{`Không tải được danh hiệu: ${error.message}`}</div>
          : !list ? <div style={{ color: 'var(--color-text-muted)' }}>Đang tải danh hiệu...</div>
            : !list.length ? <div style={{ color: 'var(--color-text-muted)' }}>Chưa có danh hiệu nào.</div>
              : list.map(item => (
                <div key={item.key} className={`achievement-card ${item.is_unlocked ? 'unlocked' : 'locked'}`}>
                  <div className="achievement-icon">{item.icon || '🏆'}</div>
                  <div style={{ flex: 1 }}>
                    <div className="achievement-name">{item.name}</div>
                    <div className="achievement-desc">{item.description}</div>
                    {item.is_unlocked ? <div className="achievement-date">{`✓ Đạt được: ${item.unlocked_at || 'Gần đây'}`}</div>
                      : <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: '0.4rem' }}>Chưa mở khóa</div>}
                  </div>
                </div>
              ))}
      </div>
    </div>
  );
}

export default function ProfileAchievementsPage() {
  return (
    <ProfileLayout tab="achievements" title={name => `Danh hiệu - ${name}`}>
      {(_, username) => <Achievements username={username} />}
    </ProfileLayout>
  );
}

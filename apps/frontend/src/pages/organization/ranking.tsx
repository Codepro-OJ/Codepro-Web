import { OrgLayout, VerifiedIcon } from '@/features/organization/OrgLayout';
import { orgApi, orgCss, type Envelope, type RankRow } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bảng xếp hạng Tổ chức | CodeProOJ', css: orgCss({ table: true }) };

const row = { textAlign: 'center', padding: '2.5rem', color: 'var(--color-text-muted)' } as const;

// The old page's own colour steps, kept so the table looks the same.
function tierColor(rating: number) {
  if (rating >= 2600) return 'var(--color-danger)';
  if (rating >= 2200) return 'var(--color-warning)';
  if (rating >= 1900) return 'var(--color-accent)';
  if (rating >= 1600) return 'var(--color-info)';
  if (rating >= 1400) return 'var(--color-info)';
  if (rating >= 1200) return 'var(--color-success)';
  return 'var(--color-text-muted)';
}

function Ranking({ slug }: { slug: string }) {
  const list = useApi<Envelope<{ objects: RankRow[] }>>(orgApi(slug, 'ranking/'));
  const rows = list.data?.data.objects;
  return (
    <div className="org-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 className="org-panel-title">{`Bảng Xếp Hạng Nội Bộ (${rows?.length ?? 0} thành viên)`}</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '.85rem', marginTop: 2 }}>Xếp theo điểm xếp hạng Elo quốc tế &amp; số bài toán thuật toán đã giải.</p>
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 70, textAlign: 'center' }}>Hạng</th><th>Thành viên</th><th style={{ textAlign: 'center' }}>Vai trò</th>
              <th style={{ textAlign: 'center' }}>Elo Rating</th><th style={{ textAlign: 'center' }}>Cấp bậc</th>
              <th style={{ textAlign: 'center' }}>Bài đã giải</th><th style={{ textAlign: 'right' }}>Điểm tổng</th>
            </tr>
          </thead>
          <tbody>
            {list.error ? <tr><td colSpan={7} role="alert" style={{ ...row, color: 'var(--color-danger)' }}>{list.error.message}</td></tr>
              : !rows ? <tr><td colSpan={7} role="status" style={row}>Đang tải bảng xếp hạng...</td></tr>
                : !rows.length ? <tr><td colSpan={7} style={row}>Chưa có dữ liệu xếp hạng.</td></tr>
                  : rows.map(user => {
                    const color = tierColor(user.rating);
                    const top = user.rank <= 3;
                    return (
                      <tr key={user.username}>
                        <td style={{ textAlign: 'center', fontWeight: 800, fontSize: top ? '1.2rem' : '.95rem', color: top ? 'var(--color-warning)' : 'var(--color-text-muted)' }}>{['🥇', '🥈', '🥉'][user.rank - 1] || `#${user.rank}`}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '.65rem' }}>
                            <div aria-hidden="true" style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--color-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color, border: '1px solid var(--color-border)' }}>{user.username.charAt(0).toUpperCase()}</div>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '.35rem' }}>
                                <a href={`/profile/${encodeURIComponent(user.username)}`} style={{ fontWeight: 700, color, textDecoration: 'none' }} translate="no">{user.username}</a>
                                {user.is_verified && <VerifiedIcon />}
                              </div>
                              <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)' }} translate="no">{user.display_name}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}><span style={{ fontSize: '.76rem', fontWeight: 700, padding: '.2rem .6rem', borderRadius: 6, background: 'rgba(255,255,255,.08)', color: user.role_color }} translate="no">{user.role}</span></td>
                        <td style={{ textAlign: 'center' }}><strong style={{ color, fontSize: '1.05rem' }}>{user.rating}</strong></td>
                        <td style={{ textAlign: 'center' }}><span style={{ fontSize: '.78rem', fontWeight: 700, color }}>{user.display_rank}</span></td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--color-text)' }}>{user.solved_count.toLocaleString()}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-text-secondary)' }}>{user.points.toLocaleString()}</td>
                      </tr>
                    );
                  })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function OrganizationRanking() {
  return <OrgLayout tab="ranking" title={meta.title}>{slug => <Ranking slug={slug} />}</OrgLayout>;
}

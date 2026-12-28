import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { CommunityPage, LINKS, SPAN_TWO, SideMenu, communityCss, muted } from '@/features/community/Layout';
import { communityId } from '@/features/community/links';
import { COMMUNITY_API, initial, type CommunityResponse, type Group, type Objects } from '@/features/community/model';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Nhóm & Câu Lạc Bộ Tin Học | CodeProOJ Community', css: communityCss() };

export default function Groups() {
  const list = useApi<CommunityResponse<Objects<Group>>>(`${COMMUNITY_API}/groups`);
  const [joining, setJoining] = useState(0);
  const groups = list.data?.data.objects;

  const join = async (id: number) => {
    setJoining(id);
    try {
      const result = await api<CommunityResponse<{ message?: string }>>(`${COMMUNITY_API}/groups/${id}/join`, { method: 'POST' });
      alert(t(result.data.message || 'Đã tham gia nhóm!'));
      await list.reload();
    } catch (error) {
      alert(t((error as Error).message));
    } finally {
      setJoining(0);
    }
  };

  return (
    <CommunityPage left={<SideMenu title="Menu Cộng đồng" links={[LINKS.home, LINKS.forum, { ...LINKS.groups, active: true }, LINKS.notifications]} />}>
      <main className="comm-main" style={SPAN_TWO}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.6rem', color: 'var(--color-text)', fontWeight: 800, marginBottom: '0.3rem' }}><Icon name="users" /> Câu lạc bộ và đội tuyển</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Kết nối các nhóm luyện thi ICPC, đội tuyển học sinh giỏi tỉnh, chuyên Tin và các câu lạc bộ đại học.</p>
        </div>
        <div className="forum-cat-grid">
          {list.error ? <div role="alert" style={muted}>{`Không thể tải danh sách nhóm: ${list.error.message}`}</div>
            : !groups ? <div style={muted}>Đang tải danh sách câu lạc bộ...</div>
              : !groups.length ? <div style={{ ...muted, color: 'var(--color-text-dim)' }}>Chưa có nhóm nào được tạo.</div>
                : groups.map(group => {
                  const id = communityId(group.id);
                  return (
                    <div key={id} className="comm-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem' }}>
                          <div className="comm-avatar" aria-hidden="true" translate="no" style={{ background: 'var(--color-accent)', fontSize: '1.1rem' }}>{initial(group.name)}</div>
                          <div>
                            <h3 translate="no" style={{ color: 'var(--color-text)', fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>{group.name}</h3>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Trưởng nhóm: <span translate="no">{group.owner_username}</span></div>
                          </div>
                        </div>
                        <p translate="no" style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>{group.description}</p>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--color-border-subtle)' }}>
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-info)', fontWeight: 600 }}>{`${group.member_count ?? 0} thành viên`}</span>
                        <button type="button" className="comm-btn-primary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }} disabled={joining === id} onClick={() => join(id)}>
                          {joining === id ? 'Đang gửi...' : 'Tham gia'}
                        </button>
                      </div>
                    </div>
                  );
                })}
        </div>
      </main>
    </CommunityPage>
  );
}

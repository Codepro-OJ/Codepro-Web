import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { CommunityPage, LINKS, SPAN_TWO, SideMenu, communityCss } from '@/features/community/Layout';
import { communityId } from '@/features/community/links';
import { COMMUNITY_API, profileUrl, shortDate, threadUrl, type CommunityResponse, type ForumCategory, type Objects, type ThreadSummary } from '@/features/community/model';
import { useApi } from '@/lib/api';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Diễn Đàn Thảo Luận | CodeProOJ Community', css: communityCss('forum'), aliases: ['forum/index'] };

const CREATE = '/frontend/html/community/forum/create-thread.html';
const heading = { fontSize: '1.1rem', color: 'var(--color-text)', fontWeight: 700, marginBottom: '0.85rem' };
const cell = { textAlign: 'center' as const, padding: '2rem' };

export default function ForumIndex() {
  // The old category links pointed at a page that never existed; ?category= now filters this list.
  const [category] = useState(() => query('category'));
  const categories = useApi<CommunityResponse<Objects<ForumCategory>>>(`${COMMUNITY_API}/forum/categories`);
  const threads = useApi<CommunityResponse<Objects<ThreadSummary>>>(`${COMMUNITY_API}/forum/threads${category ? `?category=${encodeURIComponent(category)}` : ''}`);
  const cats = categories.data?.data.objects;
  const rows = threads.data?.data.objects;
  const current = cats?.find(cat => cat.slug === category);

  return (
    <CommunityPage left={<>
      <SideMenu title="Menu Cộng đồng" links={[LINKS.home, { ...LINKS.forum, active: true }, LINKS.groups, LINKS.notifications]} />
      <div className="comm-sidebar-card">
        <a href={CREATE} className="comm-btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Tạo chủ đề mới</a>
      </div>
    </>}>
      <main className="comm-main" style={SPAN_TWO}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', color: 'var(--color-text)', fontWeight: 800, marginBottom: '0.3rem' }}><Icon name="send" /> Diễn đàn</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Hỏi đáp, trao đổi kỹ thuật và chia sẻ kinh nghiệm thi đấu lập trình.</p>
          </div>
          <a href={CREATE} className="comm-btn-primary">Đăng chủ đề</a>
        </div>

        <h2 style={heading}>Chuyên Mục Thảo Luận</h2>
        <section className="forum-cat-grid">
          {categories.error ? <div role="alert" style={{ color: 'var(--color-text-muted)', padding: '2rem' }}>{`Không thể tải chuyên mục: ${categories.error.message}`}</div>
            : !cats ? <div style={{ color: 'var(--color-text-muted)', padding: '2rem' }}>Đang tải chuyên mục...</div>
              : cats.map(cat => (
                <a key={cat.slug} href={`?category=${encodeURIComponent(cat.slug)}`} className="forum-cat-card" aria-current={cat.slug === category ? 'true' : undefined}
                  style={cat.slug === category ? { borderColor: 'var(--color-primary)' } : undefined}>
                  <div>
                    <div className="forum-cat-title"><span>💬</span> <span translate="no">{cat.name}</span></div>
                    <div className="forum-cat-desc" translate="no">{cat.description}</div>
                  </div>
                  <div className="forum-cat-meta">
                    <span>{`${cat.thread_count || 0} chủ đề`}</span>
                    <span>{`${cat.post_count || 0} phản hồi`}</span>
                  </div>
                </a>
              ))}
        </section>

        <h2 style={heading}>
          {category ? <>Chủ đề trong chuyên mục <span translate="no">{current?.name || category}</span> · <a href="?" style={{ fontSize: '0.85rem', color: 'var(--color-primary)' }}>Xem tất cả</a></> : 'Các Chủ Đề Thảo Luận Mới Nhất'}
        </h2>
        <section className="comm-card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="forum-thread-table">
            <thead><tr><th>Chủ đề</th><th>Chuyên mục</th><th>Phản hồi</th><th>Lượt xem</th><th>Cập nhật</th></tr></thead>
            <tbody>
              {threads.error ? <tr><td colSpan={5} role="alert" style={{ ...cell, color: 'var(--color-danger)' }}>{`Không thể tải danh sách chủ đề: ${threads.error.message}`}</td></tr>
                : !rows ? <tr><td colSpan={5} style={{ ...cell, color: 'var(--color-text-muted)' }}>Đang tải danh sách chủ đề...</td></tr>
                  : !rows.length ? <tr><td colSpan={5} style={{ ...cell, color: 'var(--color-text-dim)' }}>Chưa có chủ đề thảo luận nào.</td></tr>
                    : rows.map(thread => (
                      <tr key={thread.id} className="forum-thread-row">
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            {thread.is_pinned && <span className="pinned-badge">GHIM</span>}
                            {thread.is_locked && <span className="locked-badge">KHÓA</span>}
                            <a href={threadUrl(communityId(thread.id))} className="forum-thread-title" translate="no">{thread.title}</a>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                            Tác giả: <a href={profileUrl(thread.author_username)} translate="no" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>{thread.author_username}</a>
                          </div>
                        </td>
                        <td><span translate="no" style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', background: 'var(--color-card)', padding: '0.2rem 0.5rem', borderRadius: 4 }}>{thread.category_name}</span></td>
                        <td style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{thread.reply_count ?? 0}</td>
                        <td style={{ color: 'var(--color-text-muted)' }}>{thread.view_count ?? 0}</td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>{shortDate(thread.last_activity_at)}</td>
                      </tr>
                    ))}
            </tbody>
          </table>
        </section>
      </main>
    </CommunityPage>
  );
}

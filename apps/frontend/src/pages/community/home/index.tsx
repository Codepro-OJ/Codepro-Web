import { useState, type ReactNode } from 'react';
import { CommunityPage, LINKS, SideMenu, communityCss, dim, muted } from '@/features/community/Layout';
import { communityId, rankClass } from '@/features/community/links';
import { COMMUNITY_API, initial, postUrl, profileUrl, shortDate, threadUrl, type CommunityResponse, type Feed, type Post } from '@/features/community/model';
import { api, useApi } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = { title: 'Cộng Đồng Lập Trình | CodeProOJ', css: communityCss('feed') };

const rowStyle = { padding: '0.6rem 0', borderBottom: '1px solid var(--color-border-subtle)' };
const rowLink = { color: 'var(--color-text)', fontSize: '0.88rem', textDecoration: 'none' };

function PostCard({ post }: { post: Post }) {
  const id = communityId(post.id);
  const [likes, setLikes] = useState(post.like_count || 0);
  const [liking, setLiking] = useState(false);
  const like = async () => {
    setLiking(true);
    try {
      const result = await api<CommunityResponse<{ reaction_count: number }>>(`${COMMUNITY_API}/reactions`, { method: 'POST', body: { target_type: 'post', target_id: id, reaction_type: 'like' } });
      setLikes(result.data.reaction_count);
    } catch (error) {
      alert(t((error as Error).message));
    } finally {
      setLiking(false);
    }
  };
  return (
    <article className="comm-card" id={`post-${id}`}>
      <div className="comm-card-header">
        <div className="comm-author-box">
          <div className="comm-avatar" aria-hidden="true" translate="no">{initial(post.author_username)}</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <a href={profileUrl(post.author_username)} className="comm-author-name" translate="no">{post.author_username}</a>
              <span className={`comm-rank-badge ${rankClass(post.author_rank)}`}>{post.author_rank || 'Newbie'}</span>
            </div>
            <div className="comm-time-meta">{shortDate(post.created_at)} {post.is_pinned && <>· <strong style={{ color: 'var(--color-warning)' }}>Ghim</strong></>}</div>
          </div>
        </div>
      </div>
      <h2 className="comm-post-title"><a href={postUrl(id)} translate="no">{post.title}</a></h2>
      <div className="comm-post-content" translate="no">{post.summary || `${post.content.slice(0, 240)}...`}</div>
      <div className="comm-tag-list" translate="no">{post.tags?.map(tag => <span key={tag} className="comm-tag">#{tag}</span>)}</div>
      <div className="comm-action-bar">
        <button type="button" className="comm-btn-act" disabled={liking} onClick={like}>{likes} Thích</button>
        <a href={`${postUrl(id)}#comments`} className="comm-btn-act" style={{ textDecoration: 'none' }}>{`${post.comment_count || 0} Bình luận`}</a>
        <a href={postUrl(id)} className="comm-btn-act" style={{ textDecoration: 'none' }}>{`${post.view_count || 0} Lượt xem`}</a>
      </div>
    </article>
  );
}

function Composer({ onPosted }: { onPosted: () => void }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!title.trim() || !content.trim()) return alert(t('Vui lòng nhập đầy đủ tiêu đề và nội dung bài viết!'));
    setBusy(true);
    try {
      await api(`${COMMUNITY_API}/posts`, { method: 'POST', body: { title: title.trim(), content: content.trim() } });
      setTitle('');
      setContent('');
      onPosted();
    } catch (error) {
      alert(t((error as Error).message));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="comm-composer-box">
      <input type="text" aria-label="Tiêu đề bài viết" placeholder="Tiêu đề bài viết hoặc câu hỏi của bạn..." className="comm-composer-input" style={{ minHeight: 'auto', marginBottom: '0.6rem' }} value={title} onChange={event => setTitle(event.target.value)} />
      <textarea aria-label="Nội dung bài viết" placeholder="Bạn đang nghĩ gì? Chia sẻ kinh nghiệm giải thuật, mẹo tối ưu code..." className="comm-composer-input" value={content} onChange={event => setContent(event.target.value)} />
      <div className="comm-composer-actions">
        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>Hỗ trợ Markdown &amp; KaTeX</span>
        <button type="button" className="comm-btn-primary" disabled={busy} onClick={submit}>{busy ? 'Đang đăng...' : 'Đăng bài'}</button>
      </div>
    </section>
  );
}

function SideCard({ title, children }: { title: string; children: ReactNode }) {
  return <div className="comm-sidebar-card"><div className="comm-sidebar-title">{title}</div>{children}</div>;
}

export default function CommunityHome() {
  const feed = useApi<CommunityResponse<Feed>>(`${COMMUNITY_API}/feed`);
  const data = feed.data?.data;
  const status = (text: string) => feed.error ? <div style={dim} role="alert">{feed.error.message}</div> : <div style={dim}>{text}</div>;

  return (
    <CommunityPage left={<>
      <SideMenu title="Khám phá" links={[
        { ...LINKS.home, active: true }, LINKS.forum, LINKS.groups, LINKS.notifications,
        { href: '/frontend/html/ranking/index.html', icon: 'trophy', label: 'Xếp hạng' },
      ]} />
      <div className="comm-sidebar-card">
        <div className="comm-sidebar-title">Soạn thảo</div>
        <a href="/frontend/html/community/posts/create.html" className="comm-btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Viết bài mới</a>
      </div>
    </>}>
      <main className="comm-main">
        <Composer onPosted={feed.reload} />
        <section aria-live="polite">
          {feed.error ? <div style={muted} role="alert">{`Không thể tải bài viết cộng đồng: ${feed.error.message}`}</div>
            : !data ? <div style={{ ...muted, textAlign: 'center' }}>Đang tải tin tức cộng đồng...</div>
              : !data.posts.length ? <div style={muted}>Chưa có bài viết nào. Hãy là người đầu tiên chia sẻ!</div>
                : data.posts.map(post => <PostCard key={post.id} post={post} />)}
        </section>
      </main>
      <aside className="comm-right-sidebar">
        <SideCard title="Top Lập Trình Viên">
          {!data ? status('Đang tải bảng xếp hạng...') : !data.top_coders.length ? <div style={dim}>Chưa có dữ liệu xếp hạng.</div>
            : data.top_coders.map((coder, index) => {
              const color = getTier(coder.rating).color;
              return (
                <div key={coder.username} className="top-coder-row">
                  <div className="top-coder-rank">#{index + 1}</div>
                  <div style={{ flex: 1 }}>
                    <a href={profileUrl(coder.username)} translate="no" style={{ color, fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none' }}>{coder.username}</a>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{`${coder.display_rank || 'Newbie'} · ${coder.problem_count || 0} bài AC`}</div>
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color }}>{coder.rating ?? 0}</span>
                </div>
              );
            })}
        </SideCard>
        <SideCard title="Thảo luận sôi nổi">
          {!data ? status('Đang tải...') : !data.trending_threads.length ? <div style={dim}>Chưa có chủ đề nổi bật.</div>
            : data.trending_threads.map(thread => (
              <div key={thread.id} style={rowStyle}>
                <a href={threadUrl(communityId(thread.id))} style={{ ...rowLink, fontWeight: 600, display: 'block', lineHeight: 1.4 }}>
                  {thread.is_pinned && <span style={{ color: 'var(--color-warning)' }}>📌 </span>}<span translate="no">{thread.title}</span>
                </a>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: '0.25rem' }}>
                  <span translate="no">{thread.category_name}</span> · <span>{`${thread.reply_count || 0} phản hồi`}</span>
                </div>
              </div>
            ))}
        </SideCard>
        <SideCard title="Kỳ thi sắp diễn ra">
          {!data ? status('Đang tải...') : !data.upcoming_contests.length ? <div style={dim}>Hiện chưa có kỳ thi mới.</div>
            : data.upcoming_contests.map(contest => (
              <div key={contest.key} style={rowStyle}>
                <a href={`/contests/${encodeURIComponent(contest.key)}`} translate="no" style={{ ...rowLink, fontWeight: 700 }}>{contest.name}</a>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-warning)', marginTop: '0.2rem' }}>{`⏱ Bắt đầu: ${formatDate(contest.start_time)}`}</div>
              </div>
            ))}
        </SideCard>
      </aside>
    </CommunityPage>
  );
}

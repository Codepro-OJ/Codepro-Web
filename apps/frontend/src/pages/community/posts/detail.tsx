import { useEffect, useState } from 'react';
import { Markdown } from '@/components/Markdown';
import { CommunityPage, LINKS, SPAN_TWO, SideMenu, communityCss } from '@/features/community/Layout';
import { communityId } from '@/features/community/links';
import { COMMUNITY_API, initial, shortDate, type CommunityResponse, type Objects, type Post, type PostComment } from '@/features/community/model';
import { api, useApi } from '@/lib/api';
import { formatDate, query } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Chi Tiết Bài Viết | CodeProOJ Community', css: communityCss('feed') };

const dim = { color: 'var(--color-text-dim)', padding: '1.5rem 0' };

export default function PostDetail() {
  const [id] = useState(() => communityId(query('id')));
  const post = useApi<CommunityResponse<Post>>(id ? `${COMMUNITY_API}/posts/${id}` : null);
  const comments = useApi<CommunityResponse<Objects<PostComment>>>(id ? `${COMMUNITY_API}/posts/${id}/comments` : null);
  const data = post.data?.data;
  const [likes, setLikes] = useState<number | null>(null);
  const [liking, setLiking] = useState(false);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const list = comments.data?.data.objects;

  // The feed links to #comments; the section only exists once the post has loaded.
  useEffect(() => {
    if (data && location.hash === '#comments') document.getElementById('comments')?.scrollIntoView();
  }, [data]);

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

  const send = async () => {
    if (!comment.trim()) return alert(t('Vui lòng nhập nội dung bình luận!'));
    setSending(true);
    try {
      await api(`${COMMUNITY_API}/posts/${id}/comments`, { method: 'POST', body: { content: comment.trim() } });
      setComment('');
      await comments.reload();
    } catch (error) {
      alert(t((error as Error).message));
    } finally {
      setSending(false);
    }
  };

  const title = !id || post.error ? 'Không tìm thấy bài viết' : data ? data.title : 'Đang tải bài viết...';
  return (
    <CommunityPage left={<SideMenu title="Menu" links={[{ ...LINKS.home, label: 'Về Trang chủ Feed', back: true, active: true }, LINKS.forum]} />}>
      <main className="comm-main" style={SPAN_TWO}>
        <article className="comm-card">
          <h1 translate={data ? 'no' : undefined} style={{ fontSize: '1.6rem', color: 'var(--color-text)', fontWeight: 800, marginBottom: '0.75rem', lineHeight: 1.4 }}>{title}</h1>
          {post.error && <p role="alert" style={{ color: 'var(--color-text-muted)' }}>{post.error.message}</p>}
          {data && <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--color-border-subtle)' }}>
              <div className="comm-avatar" aria-hidden="true" translate="no">{initial(data.author_username)}</div>
              <div>
                <a href={`/profile/${encodeURIComponent(data.author_username)}`} translate="no" style={{ fontWeight: 700, color: 'var(--color-text)', textDecoration: 'none' }}>{data.author_username}</a>
                <div className="comm-time-meta">{formatDate(data.created_at)}</div>
              </div>
            </div>
            {/* The composer promises Markdown & KaTeX; Markdown sanitizes before inserting. */}
            <Markdown className="comm-post-content" source={data.content} copyButtons />
            <div className="comm-tag-list" translate="no" style={{ marginTop: '1.5rem' }}>{data.tags?.map(tag => <span key={tag} className="comm-tag">#{tag}</span>)}</div>
            <div className="comm-action-bar">
              <button type="button" className="comm-btn-act" disabled={liking} onClick={like}>{likes ?? data.like_count ?? 0} Thích bài viết</button>
            </div>
          </>}
        </article>

        {data && (
          <section className="comm-card" id="comments">
            <h3 style={{ color: 'var(--color-text)', fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>Bình Luận &amp; Thảo Luận</h3>
            <div style={{ marginBottom: '1.5rem' }}>
              <textarea aria-label="Nội dung bình luận" placeholder="Nhập bình luận hoặc góp ý của bạn..." className="comm-composer-input" style={{ minHeight: 80, marginBottom: '0.6rem' }} value={comment} onChange={event => setComment(event.target.value)} />
              <button type="button" className="comm-btn-primary" disabled={sending} onClick={send}>{sending ? 'Đang gửi...' : 'Gửi bình luận'}</button>
            </div>
            <div aria-live="polite">
              {comments.error ? <div role="alert" style={dim}>{`Không thể tải bình luận: ${comments.error.message}`}</div>
                : !list ? <div style={{ color: 'var(--color-text-dim)', fontSize: '0.88rem' }}>Đang tải bình luận...</div>
                  : !list.length ? <div style={dim}>Chưa có bình luận nào. Hãy chia sẻ suy nghĩ của bạn!</div>
                    : list.map(item => (
                      <div key={item.id} className="comm-comment-item">
                        <div className="comm-avatar" aria-hidden="true" translate="no" style={{ width: 34, height: 34, fontSize: '0.85rem' }}>{initial(item.author_username)}</div>
                        <div className="comm-comment-bubble">
                          <div className="comm-comment-meta">
                            <strong translate="no" style={{ color: 'var(--color-text)', fontSize: '0.88rem' }}>{item.author_username}</strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>{shortDate(item.created_at)}</span>
                          </div>
                          <div translate="no" style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{item.content}</div>
                        </div>
                      </div>
                    ))}
            </div>
          </section>
        )}
      </main>
    </CommunityPage>
  );
}

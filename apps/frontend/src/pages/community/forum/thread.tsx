import { useState } from 'react';
import { CommunityPage, LINKS, SPAN_TWO, SideMenu, communityCss } from '@/features/community/Layout';
import { communityId } from '@/features/community/links';
import { COMMUNITY_API, initial, type CommunityResponse, type Thread } from '@/features/community/model';
import { api, useApi } from '@/lib/api';
import { formatDate, query } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Chi Tiết Thảo Luận | CodeProOJ Community', css: communityCss('forum') };

const name = { fontWeight: 700, color: 'var(--color-text)' };

export default function ThreadPage() {
  const [id] = useState(() => communityId(query('id')));
  const thread = useApi<CommunityResponse<Thread>>(id ? `${COMMUNITY_API}/forum/threads/${id}` : null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const data = thread.data?.data;

  const send = async () => {
    if (!reply.trim()) return alert(t('Vui lòng nhập nội dung phản hồi!'));
    setBusy(true);
    try {
      await api(`${COMMUNITY_API}/forum/threads/${id}/reply`, { method: 'POST', body: { content: reply.trim() } });
      setReply('');
      await thread.reload();
    } catch (error) {
      alert(t((error as Error).message));
    } finally {
      setBusy(false);
    }
  };

  const title = !id || thread.error ? 'Không tìm thấy chủ đề' : data ? data.title : 'Đang tải chủ đề...';
  return (
    <CommunityPage left={<SideMenu title="Menu" links={[{ ...LINKS.forum, label: 'Quay lại Diễn đàn', back: true, active: true }, LINKS.home]} />}>
      <main className="comm-main" style={SPAN_TWO}>
        <div className="comm-card">
          <div translate="no" style={{ fontSize: '0.82rem', color: 'var(--comm-primary)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.4rem' }}>{data?.category_name || 'Chuyên mục'}</div>
          <h1 translate={data ? 'no' : undefined} style={{ fontSize: '1.5rem', color: 'var(--color-text)', fontWeight: 800, marginBottom: '1rem' }}>{title}</h1>
          {thread.error && <p role="alert" style={{ color: 'var(--color-text-muted)' }}>{thread.error.message}</p>}
          {data && (
            <div style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div className="comm-avatar" aria-hidden="true" translate="no">{initial(data.author_username)}</div>
                <div>
                  <div style={name} translate="no">{data.author_username}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{`Đăng lúc ${formatDate(data.created_at)}`}</div>
                </div>
              </div>
              <div translate="no" style={{ lineHeight: 1.6, color: 'var(--color-text)', whiteSpace: 'pre-wrap' }}>{data.content}</div>
            </div>
          )}
        </div>

        <h3 style={{ fontSize: '1.15rem', color: 'var(--color-text)', fontWeight: 700, margin: '1.5rem 0 1rem' }}>Các Phản Hồi &amp; Trao Đổi</h3>
        <div aria-live="polite">
          {data && !data.posts.length && <div style={{ color: 'var(--color-text-dim)', padding: '1.5rem 0' }}>Chưa có phản hồi nào. Hãy là người đầu tiên trao đổi!</div>}
          {data?.posts.map(post => (
            <div key={post.id} className="comm-card" style={{ marginBottom: '1rem', background: 'var(--color-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div className="comm-avatar" aria-hidden="true" translate="no" style={{ width: 32, height: 32, fontSize: '0.85rem' }}>{initial(post.author_username)}</div>
                <div>
                  <span translate="no" style={{ ...name, fontSize: '0.9rem' }}>{post.author_username}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginLeft: '0.5rem' }}>{formatDate(post.created_at)}</span>
                </div>
              </div>
              <div translate="no" style={{ lineHeight: 1.6, color: 'var(--color-text-secondary)', whiteSpace: 'pre-wrap' }}>{post.content}</div>
            </div>
          ))}
        </div>

        {data && (
          <div className="comm-card" style={{ marginTop: '1.5rem' }}>
            <h4 style={{ color: 'var(--color-text)', fontSize: '1rem', marginBottom: '0.75rem' }}><label htmlFor="replyContent">Viết phản hồi của bạn</label></h4>
            <textarea id="replyContent" placeholder="Nhập câu trả lời, trao đổi hoặc code tham khảo..." className="comm-composer-input" style={{ minHeight: 90, marginBottom: '0.75rem' }} value={reply} onChange={event => setReply(event.target.value)} />
            <button type="button" className="comm-btn-primary" disabled={busy} onClick={send}>{busy ? 'Đang gửi...' : 'Gửi phản hồi'}</button>
          </div>
        )}
      </main>
    </CommunityPage>
  );
}
